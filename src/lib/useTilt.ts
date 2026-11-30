import { useEffect } from "react";

const TILTABLE = ".card, .option-row, .class-slot, .tilt";
const MAX_DEG = 7;

/**
 * One document-level listener that gives every glass card a 3D tilt toward
 * the pointer plus a specular sheen. Skipped for touch and reduced motion.
 */
export function useTilt() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let active: HTMLElement | null = null;

    function reset(element: HTMLElement | null) {
      if (!element) return;
      element.style.removeProperty("--rx");
      element.style.removeProperty("--ry");
      element.style.removeProperty("--sheen");
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const element = (event.target as HTMLElement | null)?.closest<HTMLElement>(TILTABLE) ?? null;
      if (element !== active) {
        reset(active);
        active = element;
      }
      if (!element) return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      // Wide elements tilt less on the Y axis so rows don't swing wildly.
      const yScale = Math.min(1, 260 / box.width);
      element.style.setProperty("--ry", `${((x - 0.5) * 2 * MAX_DEG * yScale).toFixed(2)}deg`);
      element.style.setProperty("--rx", `${((0.5 - y) * 2 * MAX_DEG).toFixed(2)}deg`);
      element.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      element.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      element.style.setProperty("--sheen", "1");
    }

    function onLeave() {
      reset(active);
      active = null;
    }

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      reset(active);
    };
  }, []);
}
