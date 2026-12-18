"use client";
import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import type { Task } from "@/lib/types";

type Session = { task: string; course: string; minutes: number; reason: string };
export function PlanModal({ tasks, onClose }: { tasks: Task[]; onClose: () => void }) {
  const [hours, setHours] = useState(3);
  const [plan, setPlan] = useState<Session[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState<"openai" | "ollama" | "smart" | "unknown">("unknown");
  const active = tasks.filter(t => !t.done).length;
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/plan", { cache: "no-store", signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { if (["openai", "ollama", "smart"].includes(data.provider)) setProvider(data.provider); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  async function generate(useSuggestions = false) {
    setLoading(true); setError("");
    setPlan([]); setSource("");
    try {
      const response = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tasks, hours, useSuggestions }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create a plan.");
      setPlan(data.plan); setSource(data.source);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create a plan."); }
    finally { setLoading(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-label="Study plan" className="modal-panel">
      <div className="modal-heading"><div className="modal-icon"><Sparkles size={22}/></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>
      <h2>Build your study plan</h2><p className="muted-copy">Turn your deadlines into focused sessions.</p>
      {provider === "smart" && <div className="ai-notice">
        <strong>AI is not configured</strong>
        <p>Generate a rule-based plan now, or connect OpenAI or Ollama to use a model.</p>
        <details><summary>Set up AI</summary>
          <p>For OpenAI, set <code>OPENAI_API_KEY</code> in <code>.env.local</code> and restart the app.</p>
          <p>For Ollama, install it, run <code>ollama pull llama3.2</code>, then set <code>AI_PROVIDER=ollama</code> in <code>.env.local</code> and restart.</p>
        </details>
      </div>}
      {(provider === "openai" || provider === "ollama") && <p className="provider-label">{provider === "openai" ? "OpenAI" : "Ollama"} selected for AI planning</p>}
      <label className="plan-time">Time available this week
        <select value={hours} onChange={e => { setHours(Number(e.target.value)); setPlan([]); setError(""); }}>{[1,2,3,4,6,8].map(n => <option key={n} value={n}>{n} {n === 1 ? "hour" : "hours"}</option>)}</select>
      </label>
      {plan.length > 0 ? <div className="plan-list"><div className="plan-list-title"><strong>{plan.length} sessions</strong><span>{source === "ai" ? "AI powered" : "Smart suggestions"}</span></div>
        {plan.map((item,i) => <div className="plan-item" key={i}><span className="plan-number">{i+1}</span><div><strong>{item.task}</strong><p>{item.course} · {item.minutes} min</p><p>{item.reason}</p></div></div>)}
      </div> : <p className="plan-empty">{active ? `${active} open tasks are ready to plan.` : "Add an open task to build a plan."}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button full-button" disabled={loading || !active} onClick={() => void generate()}><Sparkles size={18}/>{loading ? "Planning…" : plan.length ? "Regenerate plan" : provider === "smart" ? "Generate suggestions" : "Generate plan"}</button>
      {error && <button className="secondary-button full-button" disabled={loading} onClick={() => void generate(true)}>Use built-in suggestions</button>}
    </section>
  </div>;
}
