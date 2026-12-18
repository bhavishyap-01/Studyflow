"use client";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { useProfile } from "@/context/ProfileContext";
import { TaskProvider } from "@/context/TaskContext";

export function WorkspaceGate({ children }: { children: ReactNode }) {
  const { profile, ready } = useProfile();
  useEffect(() => { if (ready && !profile) window.location.replace("/login"); }, [ready, profile]);
  if (!ready || !profile) return <div className="loading-screen">Opening Studyflow…</div>;
  return <TaskProvider key={profile.email} storageKey={`studyflow-tasks:${profile.email}`}>{children}</TaskProvider>;
}
