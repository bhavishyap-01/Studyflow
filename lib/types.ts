export type Priority = "High" | "Medium" | "Low";
export type Task = { id: string; title: string; course: string; dueDate: string; priority: Priority; done: boolean; estimate: number };
