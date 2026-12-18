import { NextResponse } from "next/server";
import { seedTasks } from "@/lib/seed";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";
function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const t = value as Record<string, unknown>;
  return typeof t.id === "string" && t.id.length > 0 &&
    typeof t.title === "string" && t.title.trim().length > 0 &&
    typeof t.course === "string" && t.course.trim().length > 0 &&
    typeof t.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate) &&
    ["High", "Medium", "Low"].includes(String(t.priority)) &&
    typeof t.done === "boolean" && typeof t.estimate === "number" &&
    Number.isFinite(t.estimate) && t.estimate > 0;
}
export async function GET() {
  return NextResponse.json(seedTasks);
}
// Validate and return a task collection. Each browser keeps its own saved copy.
export async function PUT(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!Array.isArray(body) || !body.every(isTask) || new Set(body.map(t => t.id)).size !== body.length) {
      return NextResponse.json({ error: "Invalid task list" }, { status: 400 });
    }
    return NextResponse.json(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
