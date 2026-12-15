import { useEffect, useState } from "react";
import { useMotionValue } from "framer-motion";

export const destinations = [
  { id: "hero", title: "Home", color: "var(--accent-hero)" },
  { id: "defense", title: "Defense", color: "var(--accent-hero)" },
  { id: "about", title: "About", color: "var(--accent-about)" },
  { id: "independent-projects", title: "Flagship labs", color: "var(--accent-projects)" },
  { id: "projects", title: "Projects", color: "var(--accent-projects)" },
  { id: "skills", title: "Skills", color: "var(--accent-skills)" },
  { id: "terminal", title: "Terminal", color: "var(--accent-terminal)" },
  { id: "contact", title: "Contact", color: "var(--accent-contact)" },
];

export function jumpToSection(id: string, instant = false) {
  const element = document.getElementById(id);
  if (!element) return;
  const top = id === "hero" ? 0 : element.getBoundingClientRect().top + window.scrollY - 100;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

// The active marker and its connecting line use the same section boundaries.
// Only the motion value changes between boundaries, without a React render.
export function usePortfolioNavigation(portfolio: boolean) {
  const [nodes, setNodes] = useState(destinations);
  const [active, setActive] = useState<typeof destinations[number]>();
  const [bar, setBar] = useState({ scrolled: false, hidden: false });
  const progress = useMotionValue(0);

  useEffect(() => {
    const main = portfolio ? document.getElementById("portfolio") : null;
    let targets: { node: typeof destinations[number]; element: HTMLElement }[] = [];
    let lastY = -1;
    let frame = 0;

    function measure() {
      frame = 0;
      if (document.body.style.position === "fixed") return;
      const y = Math.max(0, window.scrollY);
      const scrolled = y > 100;
      const hidden = lastY >= 0 && y > 400 && y > lastY;
      if (y !== lastY || !scrolled) {
        setBar(prev => prev.scrolled === scrolled && prev.hidden === hidden ? prev : { scrolled, hidden });
      }
      lastY = y;
      if (!targets.length) return;

      const line = Math.max(110, Math.min(230, window.innerHeight * .32));
      const tops = targets.map(({element}) => element.getBoundingClientRect().top);
      let index = 0;
      while (index + 1 < tops.length && tops[index + 1] <= line) index++;
      const bottom = y + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (bottom) index = targets.length - 1;
      const current = targets[index].node;
      const start = index === 0 ? 0 : y + tops[index] - line;
      const end = y + tops[index + 1] - line;
      const fraction = index === targets.length - 1 ? 0 : (y - start) / Math.max(1, end - start);
      progress.set((index + fraction) / Math.max(1, targets.length - 1));
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const resize = new ResizeObserver(schedule);
    function connect() {
      resize.disconnect();
      targets = destinations.flatMap(node => {
        const element = document.getElementById(node.id);
        if (!element || !main?.contains(element)) return [];
        resize.observe(element);
        return [{ node, element }];
      });
      setNodes(targets.map(({node}) => node));
      schedule();
    }
    const changes = new MutationObserver(connect);
    if (main) {
      changes.observe(main, { childList: true });
      connect();
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [portfolio, progress]);

  return { nodes, active, progress, ...bar };
}
