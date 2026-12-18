"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";
const AppearanceContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("studyflow-theme"); } catch { /* Use the system preference. */ }
    const initial = saved === "dark" || saved === "light" ? saved : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);
  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("studyflow-theme", next); } catch { /* Theme still applies for this visit. */ }
  }
  return <AppearanceContext.Provider value={{ theme, toggle }}>{children}</AppearanceContext.Provider>;
}
export function ThemeButton() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("ThemeButton needs AppearanceProvider");
  const { theme, toggle } = context;
  return <button type="button" className="icon-button" onClick={toggle} aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"} title={theme === "light" ? "Dark mode" : "Light mode"}>
    {theme === "light" ? <Moon size={19}/> : <Sun size={19}/>}
  </button>;
}
