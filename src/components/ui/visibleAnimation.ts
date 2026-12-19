// Keep simulation speed independent of display refresh rate. A static frame
// still needs repainting on resize and theme changes in reduced-motion mode.
export function visibleAnimation(
  element: HTMLElement,
  draw: (steps: number) => void,
  resize: () => void,
  updateTheme: () => void,
  onMove?: (event: MouseEvent) => void,
  idleAfter = Infinity,
) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 1000 / 30;
  let visible = false;
  let frame = 0;
  let previous = 0;
  let next = 0;
  let until = 0;
  function wake(event: MouseEvent) {
    onMove?.(event);
    until = performance.now() + idleAfter;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    if (now >= next - 1) {
      draw(previous ? Math.min(4, (now - previous) * 0.06) : 0);
      previous = now;
      next = (next || now) + interval;
      if (next <= now) next = now + interval;
    }
    frame = now < until ? requestAnimationFrame(tick) : 0;
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (onMove) window.removeEventListener("mousemove", wake);
    if (!visible || document.hidden || document.querySelector("dialog:modal"))
      return;
    if (motion.matches) return draw(0);
    if (onMove) window.addEventListener("mousemove", wake, { passive: true });
    until = performance.now() + idleAfter;
    previous = next = 0;
    frame = requestAnimationFrame(tick);
  }

  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(() => {
    resize();
    sync();
  });
  const theme = new MutationObserver(() => {
    updateTheme();
    sync();
  });
  updateTheme();
  viewport.observe(element);
  size.observe(element);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
  });
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("toggle", sync, true);
  document.addEventListener("close", sync, true);
  return () => {
    cancelAnimationFrame(frame);
    viewport.disconnect();
    size.disconnect();
    theme.disconnect();
    motion.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    document.removeEventListener("toggle", sync, true);
    document.removeEventListener("close", sync, true);
    if (onMove) window.removeEventListener("mousemove", wake);
  };
}
