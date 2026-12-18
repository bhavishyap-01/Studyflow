"use client";
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock3, LayoutDashboard, ListTodo, LogOut, Plus, Search, Sparkles, Target } from "lucide-react";
import { WorkspaceGate } from "@/components/WorkspaceGate";
import { BrandMark, StudyArtwork } from "@/components/StudyArtwork";
import { TaskForm } from "@/components/TaskForm";
import { TaskRow } from "@/components/TaskRow";
import { PlanModal } from "@/components/PlanModal";
import { ThemeButton } from "@/context/AppearanceContext";
import { useProfile } from "@/context/ProfileContext";
import { useTasks } from "@/context/TaskContext";
import type { Task } from "@/lib/types";
import { useRouter } from "next/navigation";

function dateLabel(date: string) {
  const d = new Date(date + "T12:00:00");
  const now = new Date();
  const diff = Math.round((d.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime()) / 86400000);
  return diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
export default function Home() {
  return <WorkspaceGate><Dashboard/></WorkspaceGate>;
}
function Dashboard() {
  const { profile, signOut } = useProfile();
  const router = useRouter();
  const { tasks, loading, error, addTask, updateTask, toggleTask, deleteTask } = useTasks();
  const [filter, setFilter] = useState("All tasks");
  const [section, setSection] = useState("Overview");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showPlan, setShowPlan] = useState(false);
  const active = tasks.filter(t => !t.done);
  const completed = tasks.filter(t => t.done);
  const percent = tasks.length ? Math.round(completed.length / tasks.length * 100) : 0;
  const upcoming = [...active].sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0,3);
  const filtered = useMemo(() => tasks.filter(t => {
    const matches = `${t.title} ${t.course}`.toLowerCase().includes(query.toLowerCase());
    return matches && (filter === "All tasks" || (filter === "Completed" ? t.done : !t.done));
  }).sort((a,b) => Number(a.done) - Number(b.done) || a.dueDate.localeCompare(b.dueDate)), [tasks, filter, query]);
  function navigate(name: string) {
    setSection(name); setFilter(name === "Completed" ? "Completed" : "All tasks"); setQuery("");
    if (name !== "Overview") document.getElementById("tasks")?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function logout() { signOut(); router.replace("/login"); }
  const nav = [{ name: "Overview", icon: LayoutDashboard }, { name: "All tasks", icon: ListTodo }, { name: "Completed", icon: CheckCircle2 }];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand-lockup"><BrandMark className="brand-mark"/><span>studyflow<span className="brand-dot">.</span></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="side-nav">{nav.map(({name,icon: Icon}) => <button key={name} className={section === name ? "nav-item selected" : "nav-item"} onClick={() => navigate(name)}><Icon size={20}/><span>{name}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-profile"><span className="avatar">{profile?.name.charAt(0).toUpperCase()}</span><div><strong>{profile?.name}</strong><small>Student workspace</small></div></div>
        <button className="signout" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-title"><span className="mobile-logo"><BrandMark className="brand-mark"/></span><span className="topbar-crumb">Workspace <span>/</span></span> {section}</div>
        <div className="topbar-actions"><ThemeButton/><button className="mobile-signout icon-button" onClick={logout} aria-label="Sign out"><LogOut size={18}/></button><span className="top-avatar avatar">{profile?.name.charAt(0).toUpperCase()}</span></div>
      </header>
      <nav className="mobile-nav">{nav.map(({name,icon: Icon}) => <button key={name} className={section === name ? "selected" : ""} onClick={() => navigate(name)}><Icon size={16}/>{name}</button>)}</nav>
      <div className="dashboard">
        <section className="welcome-hero">
          <div className="hero-copy"><div className="hero-pill">STUDY OVERVIEW</div>
            <h1>Your study space, <em>{profile?.name.split(" ")[0]}.</em></h1>
            <p>Make room for focused work and upcoming deadlines.</p>
            <div className="hero-actions"><button className="hero-primary" onClick={() => setShowPlan(true)}><Sparkles size={18}/> Build study plan</button>
              <button className="hero-secondary" onClick={() => setShowForm(true)}><Plus size={19}/> Add task</button></div>
          </div>
          <div className="hero-art"><StudyArtwork className="hero-artwork"/></div>
        </section>
        <section className="metrics">
          <div className="metric"><span className="metric-icon mint-icon"><Target size={22}/></span><div><small>Open tasks</small><strong>{active.length}</strong></div></div>
          <div className="metric"><span className="metric-icon orange-icon"><Clock3 size={22}/></span><div><small>Study time</small><strong>{Math.round(active.reduce((sum,t) => sum+t.estimate,0)/6)/10} hrs</strong></div></div>
          <div className="metric"><span className="metric-icon purple-icon"><CheckCircle2 size={22}/></span><div><small>Completed</small><strong>{completed.length}</strong></div></div>
        </section>
        <div className="content-grid">
          <section className="surface task-surface" id="tasks">
            <div className="surface-heading"><div><div className="section-kicker">YOUR WORKSPACE</div><h2>Coursework</h2></div><button className="small-add" onClick={() => setShowForm(true)}><Plus size={17}/> Add</button></div>
            <div className="task-tools"><label className="search-box"><Search size={16}/><input aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={e => setQuery(e.target.value)}/></label>
              <select aria-label="Filter tasks" value={filter} onChange={e => { setFilter(e.target.value); setSection(e.target.value === "Completed" ? "Completed" : "All tasks"); }}><option>All tasks</option><option>Active</option><option>Completed</option></select></div>
            {error && <p className="form-error">{error}</p>}
            {loading ? <p className="empty-state">Loading your tasks…</p> : filtered.length ? <div className="task-list">{filtered.map(task => <TaskRow key={task.id} task={task} dateText={dateLabel(task.dueDate)} onToggle={() => void toggleTask(task.id)} onEdit={() => setEditing(task)} onDelete={() => void deleteTask(task.id)}/>)}</div> : <p className="empty-state">No tasks found. Add a task or change your filter.</p>}
          </section>
          <aside className="dashboard-aside">
            <section className="surface progress-card"><div className="section-kicker">YOUR PROGRESS</div><h2>Task progress</h2>
              <div className="progress-value">{percent}% <span>complete</span></div><div className="progress-track"><div style={{ width: `${percent}%` }}/></div>
              <p>{completed.length} of {tasks.length} tasks completed</p></section>
            <section className="surface upcoming-card"><div className="section-kicker">DEADLINES</div><h2>Coming up</h2>
              {upcoming.length ? upcoming.map((task,i) => <div className="upcoming-item" key={task.id}><span className={i === 0 ? "date-icon urgent" : "date-icon"}><CalendarDays size={17}/></span><div><strong>{task.title}</strong><small>{task.course} · {dateLabel(task.dueDate)}</small></div></div>) : <p className="muted-copy">No upcoming deadlines.</p>}
              <button className="text-link" onClick={() => navigate("All tasks")}>View all tasks <ArrowRight size={15}/></button>
            </section>
          </aside>
        </div>
        <div className="dashboard-footer"><BookOpen size={15}/> Studyflow · Student workspace</div>
      </div>
    </main>
    {(showForm || editing) && <TaskForm key={editing?.id ?? "new"} initial={editing ?? undefined} onClose={() => { setShowForm(false); setEditing(null); }} onSave={async fields => {
      if (editing) await updateTask({ ...editing, ...fields }); else await addTask(fields);
      setShowForm(false); setEditing(null);
    }}/>}
    {showPlan && <PlanModal tasks={tasks} onClose={() => setShowPlan(false)}/>}
  </div>;
}
