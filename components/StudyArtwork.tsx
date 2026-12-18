import { useId } from "react";

export function BrandMark({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 44 44" fill="none" aria-hidden="true">
    <rect width="44" height="44" rx="13" fill="#594876"/>
    <path d="M30 10H19c-6 0-9 3-9 8s4 7 10 8l4 1c2 0 3 1 3 3s-2 3-5 3H11v-6h11c1 0 2 0 2-1s-1-2-4-2l-3-1c-5-1-8-4-8-8 0-5 4-9 10-9h11z" fill="#E8DBF7"/>
    <circle cx="33" cy="13" r="3" fill="#F1AB89"/>
  </svg>;
}

export function StudyArtwork({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return <svg className={className} viewBox="0 0 400 265" fill="none" role="img" aria-label="Abstract illustration of layered study notes and an orbit">
    <defs>
      <linearGradient id={id+"paper"} x1="115" y1="58" x2="291" y2="216" gradientUnits="userSpaceOnUse"><stop stopColor="#FFFAF0"/><stop offset="1" stopColor="#E5D8F2"/></linearGradient>
      <linearGradient id={id+"orb"} x1="233" y1="33" x2="298" y2="102" gradientUnits="userSpaceOnUse"><stop stopColor="#FFD0A4"/><stop offset="1" stopColor="#D77D70"/></linearGradient>
      <pattern id={id+"dots"} width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#816E9B" opacity=".35"/></pattern>
    </defs>
    <ellipse cx="205" cy="137" rx="170" ry="97" transform="rotate(-13 205 137)" stroke="#9E8DBB" strokeWidth="1.2" opacity=".7"/>
    <ellipse cx="205" cy="137" rx="147" ry="78" transform="rotate(14 205 137)" stroke="#B7A4C9" strokeWidth="1" strokeDasharray="3 5"/>
    <path d="M63 170 211 217 320 153 172 107z" fill="#6E598D" opacity=".2"/>
    <path d="m83 153 136 50 105-65-137-45z" fill="#79639E"/>
    <path d="m83 147 136 49 105-65-137-45z" fill="#A18BC2"/>
    <path d="m89 141 132 47 99-61-132-46z" fill="#F4E6D9" stroke="#C5A6A5" strokeWidth="1.5"/>
    <path d="m88 135 132 47 100-62-133-46z" fill="#C77E70"/>
    <path d="m88 129 132 47 100-62-133-46z" fill={`url(#${id}paper)`} stroke="#B7A4C9" strokeWidth="1.5"/>
    <path d="m111 125 78 28m-65-37 79 28m-65-37 79 28m-65-37 79 28" stroke="#9E88B4" strokeWidth="2" strokeLinecap="round" opacity=".7"/>
    <path d="m216 105 31 11 31-19-31-11z" fill="#A18AC0"/>
    <path d="m225 105 20 7 21-13-20-7z" fill={`url(#${id}dots)`}/>
    <circle cx="264" cy="63" r="34" fill={`url(#${id}orb)`}/>
    <path d="M233 75c14 13 48 14 62-1M235 54c16-8 42-8 58 0" stroke="#FBE1C1" strokeWidth="1.5" opacity=".7"/>
    <path d="M44 104v20m-10-10h20M338 68v16m-8-8h16" stroke="#8E78B0" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="66" cy="165" r="4" fill="#C88070"/><circle cx="348" cy="135" r="3.5" fill="#8A75A8"/>
  </svg>;
}
