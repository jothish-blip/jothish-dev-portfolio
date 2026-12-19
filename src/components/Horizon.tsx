import { useId } from "react";

// Shared linework for the invitation, welcome transition and policy headers.
export default function Horizon({ className }: { className: string }) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 500"
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#bceaff" />
          <stop offset=".22" stopColor="#838aff" />
          <stop offset=".52" stopColor="#513eff" stopOpacity=".52" />
          <stop offset="1" stopColor="#3648ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor="#0d1539" />
          <stop offset=".58" stopColor="#171964" />
          <stop offset=".91" stopColor="#7760ff" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id={id + "ridge"}>
          <stop stopColor="#6856ff" />
          <stop offset=".42" stopColor="#c3dbff" />
          <stop offset=".65" stopColor="#96f7ff" />
          <stop offset="1" stopColor="#6b66fd" />
        </linearGradient>
      </defs>
      <ellipse cx="300" cy="268" rx="274" ry="230" fill={`url(#${id}glow)`} />
      {Array.from({ length: 94 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 197) % 600}
          cy={(i * i * 7 + 41 * i) % 345}
          r={i % 8 === 1 ? 1.35 : 0.66}
          opacity={0.3 + (i % 6) * 0.11}
          fill="white"
        />
      ))}
      {[170, 142, 116].map((r) => (
        <circle
          key={r}
          r={r}
          cx="300"
          cy="240"
          stroke="#b9c5ff"
          strokeOpacity=".24"
          fill="none"
          strokeDasharray={r === 142 ? "2 5" : undefined}
        />
      ))}
      <circle
        cx="300"
        cy="240"
        r="88"
        fill={`url(#${id}sky)`}
        stroke="#ccd6ff"
        strokeWidth="2"
      />
      <circle cx="386" cy="103" r="4" fill="#ddffff" />
      <path d="M0 275Q110 180 271 298T600 206V510H0Z" fill="#091333" />
      {Array.from({ length: 43 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${278 + i * 4} C140 ${109 + i * 10} 211 ${452 - i * 3} 353 ${298 + i * 3} S519 ${180 + i * 6} 620 ${172 + i * 9}`}
          fill="none"
          stroke={`url(#${id}ridge)`}
          strokeOpacity={0.91 - i * 0.017}
          strokeWidth=".95"
        />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={`M-20 ${284 + i * 7} Q173 ${426 + i * 3} 321 ${334 + i * 4} T620 ${247 + i * 7}`}
          fill="none"
          stroke="#7186ff"
          opacity=".6"
        />
      ))}
    </svg>
  );
}
