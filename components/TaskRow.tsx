"use client";
import { useState } from "react";
import { Check, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { Task } from "@/lib/types";

export function TaskRow({ task, dateText, onToggle, onEdit, onDelete }: {
  task: Task; dateText: string; onToggle: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return <div className="task-row">
    <button onClick={onToggle} className={task.done ? "task-check checked" : "task-check"} aria-label={task.done ? "Mark task incomplete" : "Mark task complete"}>{task.done && <Check size={15}/>}</button>
    <div className="task-info"><strong className={task.done ? "finished" : ""}>{task.title}</strong><small>{task.course} · {dateText}</small></div>
    <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
    <div className="task-menu">
      <button className="more-button" onClick={() => setMenu(!menu)} aria-label={`Actions for ${task.title}`} aria-expanded={menu}><MoreHorizontal size={20}/></button>
      {menu && <div className="task-dropdown">
        <button onClick={() => { setMenu(false); onEdit(); }}><Pencil size={15}/> Edit task</button>
        <button className="delete-action" onClick={() => { setMenu(false); setConfirm(true); }}><Trash2 size={15}/> Delete task</button>
      </div>}
    </div>
    {confirm && <div className="modal-backdrop">
      <section role="dialog" aria-modal="true" aria-label="Delete task" className="modal-panel">
        <h2>Delete this task?</h2><p className="muted-copy">“{task.title}” will be removed.</p>
        <div className="confirm-actions"><button className="secondary-button" onClick={() => setConfirm(false)}>Cancel</button><button className="danger-button" onClick={() => { onDelete(); setConfirm(false); }}>Delete</button></div>
      </section>
    </div>}
  </div>;
}
