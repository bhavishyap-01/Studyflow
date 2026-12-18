import type { Metadata } from "next";
import "./globals.css";
import { AppearanceProvider } from "@/context/AppearanceContext";
import { ProfileProvider } from "@/context/ProfileContext";
export const metadata: Metadata = { title: "Studyflow — Make room to learn", description: "A calmer way to plan coursework and study sessions." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("studyflow-theme");document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}` }}/></head>
    <body><AppearanceProvider><ProfileProvider>{children}</ProfileProvider></AppearanceProvider></body>
  </html>;
}
