"use client";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { BrandMark, StudyArtwork } from "@/components/StudyArtwork";
import { ThemeButton } from "@/context/AppearanceContext";
import { useProfile } from "@/context/ProfileContext";

export default function Login() {
  const { profile, ready, signIn } = useProfile();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  useEffect(() => {
    if (ready && profile) window.location.replace("/");
  }, [ready, profile]);
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter your name and a valid email address.");
      return;
    }
    try {
      signIn({ name, email });
      setOpening(true);
      // Reload the workspace so its profile is read from browser storage.
      window.location.replace("/");
    } catch {
      setOpening(false);
      setError("Browser storage is unavailable. Please enable it to open your workspace.");
    }
  }
  return <main className="login-shell">
    <section className="login-art">
      <div className="brand-lockup"><BrandMark className="brand-mark"/><span>studyflow<span className="brand-dot">.</span></span></div>
      <div className="login-art-content">
        <div className="art-pill">THE STUDY STUDIO</div>
        <h1>Space to<br/><em>think clearly.</em></h1>
        <p>Keep your coursework organized and turn big deadlines into small, achievable sessions.</p>
        <div className="art-scene">
          <StudyArtwork className="login-artwork"/>
        </div>
      </div>
      <div className="art-caption"><span className="caption-dot"/> Studyflow studio · No. 01</div>
    </section>
    <section className="login-panel">
      <div className="login-top"><div className="mobile-brand brand-lockup"><BrandMark className="brand-mark"/><span>studyflow<span className="brand-dot">.</span></span></div><ThemeButton/></div>
      <div className="login-content">
        <div className="eyebrow"><span className="eyebrow-dot"/> STUDENT WORKSPACE</div>
        <h2>Welcome to Studyflow</h2>
        <p className="login-subtitle">Open your personal workspace to start planning your studies.</p>
        <form onSubmit={submit} className="login-form">
          <label>What should we call you?<input autoComplete="name" maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required/></label>
          <label>Email address<input type="email" autoComplete="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required/></label>
          {error && <p role="alert" className="form-error">{error}</p>}
          <button className="primary-button login-submit" type="submit" disabled={!ready || opening}>
            {opening ? "Opening workspace…" : "Continue to workspace"} <ArrowRight size={18}/>
          </button>
        </form>
        <div className="local-note"><span className="local-note-icon"><BookOpen size={17}/></span><p>This demo saves your profile and tasks on this device. Use the same email to return to your workspace.</p></div>
      </div>
      <div className="login-footer">Studyflow · Student planner</div>
    </section>
  </main>;
}
