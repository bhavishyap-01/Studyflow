"use client";
import { useState } from "react";
import { X } from "lucide-react";
import type { Priority, Task } from "@/lib/types";

type TaskFields = Omit<Task, "id" | "done">;
export function TaskForm({ initial, onClose, onSave }: {
  initial?: Task;
  onClose: () => void;
  onSave: (task: TaskFields) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [course, setCourse] = useState(initial?.course ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "Medium");
  const [estimate, setEstimate] = useState(initial?.estimate ?? 45);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !course.trim() || !dueDate) {
      setError("Add a task name, course and due date.");
      return;
    }
    setSaving(true);
    try { await onSave({ title: title.trim(), course: course.trim(), dueDate, priority, estimate }); }
    catch { setError("Could not save the task. Please try again."); }
    finally { setSaving(false); }
  }
  const field = "mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-leaf";
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <form role="dialog" aria-modal="true" aria-label={initial ? "Edit task" : "Add task"} onSubmit={submit} className="modal-panel task-form">
      <div className="flex items-start justify-between">
        <div><h2 className="text-lg font-semibold">{initial ? "Edit task" : "Add a task"}</h2><p className="mt-1 text-xs text-muted">Set the details for your coursework.</p></div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-canvas"><X size={17}/></button>
      </div>
      <label className="mt-5 block text-xs font-semibold">Task name<input autoFocus maxLength={160} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Prepare for calculus quiz" className={field}/></label>
      <label className="mt-4 block text-xs font-semibold">Course<input maxLength={100} value={course} onChange={e => setCourse(e.target.value)} placeholder="e.g. Calculus II" className={field}/></label>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs font-semibold">Due date<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className={field}/></label>
        <label className="text-xs font-semibold">Priority<select value={priority} onChange={e => setPriority(e.target.value as Priority)} className={field}><option>High</option><option>Medium</option><option>Low</option></select></label>
      </div>
      <label className="mt-4 block text-xs font-semibold">Estimated time<select value={estimate} onChange={e => setEstimate(Number(e.target.value))} className={field}>
        {[25,45,60,90,120].map(n => <option key={n} value={n}>{n} minutes</option>)}
      </select></label>
      {error && <p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="secondary-button">Cancel</button>
        <button disabled={saving} className="primary-button">{saving ? "Saving…" : initial ? "Save changes" : "Add task"}</button>
      </div>
    </form>
  </div>;
}
