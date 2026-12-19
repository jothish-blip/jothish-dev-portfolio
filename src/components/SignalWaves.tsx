// One static stroke for the full contour field, shared by the welcome and hero.
const contours = Array.from(
  { length: 36 },
  (_, i) =>
    `M-10 ${80 + i * 9} C240 ${-40 + i * 14} 360 ${420 - i * 7} 710 ${276 + i * 3} S1120 ${54 + i * 12} 1450 ${214 - i * 7}`,
).join(" ");

export default function SignalWaves({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 480"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={contours} stroke="currentColor" strokeWidth=".85" />
    </svg>
  );
}
