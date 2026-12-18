"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type Profile = { name: string; email: string };
const ProfileContext = createContext<{ profile: Profile | null; ready: boolean; signIn: (p: Profile) => void; signOut: () => void } | null>(null);
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("studyflow-profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.name === "string" && typeof parsed.email === "string") setProfile(parsed);
      }
    } catch { /* Start with the welcome screen if saved data is unavailable. */ }
    setReady(true);
  }, []);
  function signIn(next: Profile) {
    const normalized = { name: next.name.trim(), email: next.email.trim().toLowerCase() };
    localStorage.setItem("studyflow-profile", JSON.stringify(normalized));
    const workspaceKey = `studyflow-tasks:${normalized.email}`;
    try {
      const legacyTasks = localStorage.getItem("studyflow-tasks");
      if (legacyTasks && !localStorage.getItem(workspaceKey) && !localStorage.getItem("studyflow-legacy-imported")) {
        localStorage.setItem(workspaceKey, legacyTasks);
        localStorage.setItem("studyflow-legacy-imported", "yes");
      }
    } catch { /* A failed optional import should not prevent opening the workspace. */ }
    setProfile(normalized);
  }
  function signOut() {
    localStorage.removeItem("studyflow-profile");
    setProfile(null);
  }
  return <ProfileContext.Provider value={{ profile, ready, signIn, signOut }}>{children}</ProfileContext.Provider>;
}
export function useProfile() {
  const value = useContext(ProfileContext);
  if (!value) throw new Error("useProfile needs ProfileProvider");
  return value;
}
