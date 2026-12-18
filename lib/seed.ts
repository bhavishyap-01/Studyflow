import type { Task } from "@/lib/types";
const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate()+offset); return d.toISOString().slice(0,10); };
export const seedTasks: Task[] = [
 { id:"seed-1", title:"Finish research proposal", course:"Research Methods", dueDate:day(1), priority:"High", done:false, estimate:90 },
 { id:"seed-2", title:"Review lecture notes: neural networks", course:"Machine Learning", dueDate:day(2), priority:"Medium", done:false, estimate:45 },
 { id:"seed-3", title:"Build API endpoint prototype", course:"Web Development", dueDate:day(3), priority:"High", done:false, estimate:120 },
 { id:"seed-4", title:"Read chapter 6 and summarize", course:"Data Structures", dueDate:day(5), priority:"Low", done:true, estimate:60 },
 { id:"seed-5", title:"Practice sorting algorithms", course:"Data Structures", dueDate:day(6), priority:"Medium", done:false, estimate:45 },
];
