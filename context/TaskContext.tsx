"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Task } from "@/lib/types";
import { seedTasks } from "@/lib/seed";

type TaskInput = Omit<Task, "id" | "done">;
type TaskContextValue = {
  tasks: Task[];
  loading: boolean;
  error: string;
  addTask: (input: TaskInput) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
};
const TaskContext = createContext<TaskContextValue | null>(null);
export function TaskProvider({ children, storageKey }: { children: ReactNode; storageKey: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const current = useRef<Task[]>([]);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      let list: Task[];
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed)) throw new Error("Invalid saved tasks");
          list = parsed as Task[];
        } else {
          const response = await fetch("/api/tasks", { cache: "no-store" });
          if (!response.ok) throw new Error("Task service unavailable");
          list = await response.json();
        }
      } catch {
        list = seedTasks;
        if (!cancelled) setError("Could not load saved tasks. Showing example tasks.");
      }
      if (!cancelled) {
        current.current = list;
        setTasks(list);
        setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [storageKey]);

  async function persist(next: Task[]) {
    current.current = next;
    setTasks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setError("");
    } catch {
      setError("Browser storage is unavailable. Changes will last only for this session.");
    }
    try {
      const response = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!response.ok) throw new Error("Task service unavailable");
    } catch {
      setError("The task service is unavailable. Check browser storage for your changes.");
    }
  }
  const value: TaskContextValue = {
    tasks, loading, error,
    addTask: async input => persist([{ ...input, id: crypto.randomUUID(), done: false }, ...current.current]),
    updateTask: async task => persist(current.current.map(t => t.id === task.id ? task : t)),
    deleteTask: async id => persist(current.current.filter(t => t.id !== id)),
    toggleTask: async id => persist(current.current.map(t => t.id === id ? { ...t, done: !t.done } : t)),
  };
  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
export function useTasks() {
  const value = useContext(TaskContext);
  if (!value) throw new Error("useTasks must be used inside TaskProvider");
  return value;
}
