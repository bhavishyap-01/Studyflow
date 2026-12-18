import { NextResponse } from "next/server";
import type { Task } from "@/lib/types";

type Session = { task: string; course: string; minutes: number; reason: string };
type Provider = "openai" | "ollama" | "smart";
export const dynamic = "force-dynamic";
function configuredProvider(): Provider {
  if (process.env.AI_PROVIDER === "ollama") return "ollama";
  if (process.env.AI_PROVIDER === "smart") return "smart";
  return process.env.OPENAI_API_KEY ? "openai" : "smart";
}
export async function GET() {
  return NextResponse.json({ provider: configuredProvider() }, { headers: { "Cache-Control": "no-store" } });
}
const priorityRank = { High: 0, Medium: 1, Low: 2 };
function suggestions(tasks: Task[], available: number): Session[] {
  const ordered = tasks.filter(t => !t.done).sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate) || priorityRank[a.priority] - priorityRank[b.priority]);
  let remaining = available;
  const sessions: Session[] = [];
  for (const task of ordered) {
    const minutes = Math.min(task.estimate, remaining);
    if (minutes <= 0) break;
    sessions.push({
      task: task.title, course: task.course, minutes,
      reason: task.priority === "High" ? "Prioritize this high priority deadline." : "Fit this work around your earlier deadlines.",
    });
    remaining -= minutes;
  }
  return sessions;
}
function validTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const t = value as Record<string, unknown>;
  return typeof t.id === "string" && typeof t.title === "string" &&
    typeof t.course === "string" && typeof t.dueDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate) &&
    ["High", "Medium", "Low"].includes(String(t.priority)) &&
    typeof t.done === "boolean" && typeof t.estimate === "number" &&
    Number.isFinite(t.estimate) && t.estimate > 0;
}
function readSessions(value: unknown, tasks: Task[], available: number): Session[] {
  if (!Array.isArray(value)) throw new Error("Invalid plan");
  const sessions: Session[] = [];
  const used = new Set<string>();
  let remaining = available;
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const task = tasks.find(t => t.id === item.taskId && !t.done);
    if (!task || used.has(task.id) || typeof item.minutes !== "number" || !Number.isFinite(item.minutes) || item.minutes < 1 || typeof item.reason !== "string") continue;
    const minutes = Math.min(Math.floor(item.minutes), task.estimate, remaining);
    if (minutes <= 0) break;
    sessions.push({ task: task.title, course: task.course, minutes, reason: item.reason.slice(0, 240) });
    used.add(task.id);
    remaining -= minutes;
  }
  if (tasks.some(t => !t.done) && sessions.length === 0) throw new Error("Empty plan");
  return sessions;
}
export async function POST(request: Request) {
  let body: { tasks?: unknown; hours?: unknown; useSuggestions?: unknown };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  if (!body || !Array.isArray(body.tasks) || body.tasks.length > 200 || !body.tasks.every(validTask) ||
      typeof body.hours !== "number" || !Number.isFinite(body.hours) || body.hours <= 0 || body.hours > 24) {
    return NextResponse.json({ error: "Add valid tasks and choose up to 24 study hours." }, { status: 400 });
  }
  const tasks = body.tasks;
  const available = Math.floor(body.hours * 60);
  const provider = configuredProvider();
  if (provider === "smart" || body.useSuggestions === true || !tasks.some(t => !t.done)) {
    return NextResponse.json({ plan: suggestions(tasks, available), source: "smart" });
  }
  const messages = [
    { role: "system", content: "Create a realistic study plan. Return JSON with a plan array of objects containing taskId, minutes and reason. Use only provided task IDs, schedule each at most once, omit completed tasks, and stay within availableMinutes. Prioritize nearer deadlines and high priority tasks. Do not exceed each task's estimate." },
    { role: "user", content: JSON.stringify({ today: new Date().toISOString().slice(0, 10), availableMinutes: available, tasks: tasks.filter(t => !t.done) }) },
  ];
  try {
    const response = provider === "ollama"
      ? await fetch(`${(process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "")}/api/chat`, {
          method: "POST", signal: AbortSignal.timeout(90000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: process.env.OLLAMA_MODEL || "llama3.2", messages, stream: false, format: "json" }),
        })
      : await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST", signal: AbortSignal.timeout(25000),
          headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.4, response_format: { type: "json_object" }, messages }),
        });
    if (!response.ok) {
      const error = provider === "ollama"
        ? "Ollama could not generate a plan. Check that Ollama is running and the configured model is downloaded."
        : response.status === 401 ? "OpenAI rejected the API key. Check OPENAI_API_KEY in .env.local and restart the app."
        : response.status === 429 ? "OpenAI usage limits were reached. Check your API quota and billing."
        : "OpenAI could not generate a plan. Check the configured model and try again.";
      return NextResponse.json({ error }, { status: 502 });
    }
    const data = await response.json();
    const content = provider === "ollama" ? data.message?.content : data.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("No plan returned");
    const parsed = JSON.parse(content);
    return NextResponse.json({ plan: readSessions(parsed.plan, tasks, available), source: "ai" });
  } catch {
    return NextResponse.json({ error: provider === "ollama"
      ? "Could not get a valid response from Ollama. Check that it is running and the model is available."
      : "Could not get a valid response from OpenAI. Please try again." }, { status: 502 });
  }
}
