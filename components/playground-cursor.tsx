"use client";

import { useEffect, useRef } from "react";

const labelFor = (element: Element | null) => {
  const target = element?.closest<HTMLElement>("[data-cursor], a, button, .card, .skill, .sticker");
  if (!target) return "";
  if (target.dataset.cursor) return target.dataset.cursor;
  const href = target.getAttribute("href");
  if (href === "#projects") return "KARYA";
  if (href === "#about") return "TENTANG";
  if (href === "#contact") return "KONTAK";
  if (href === "#top") return "ATAS";
  if (target.classList.contains("card")) return "BUKA";
  if (target.classList.contains("skill")) return "";
  if (target.classList.contains("theme")) return "WARNA";
  if (target.classList.contains("button")) return "JELAJAH";
  if (target.classList.contains("sticker")) return "GESER";
  return "BUKA";
};

export function PlaygroundCursor() {
  const dot = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduceMotion.matches) return;

    const root = document.documentElement;
    root.classList.add("has-playground-cursor");
    let targetX = -100, targetY = -100, ringX = -100, ringY = -100, frame = 0;
    const animate = () => {
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;
      if (dot.current) dot.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      frame = requestAnimationFrame(animate);
    };
    const move = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      const label = labelFor(event.target as Element);
      const isDark = Boolean((event.target as Element).closest(".contact, footer"));
      ring.current?.setAttribute("data-label", label);
      ring.current?.classList.toggle("is-active", Boolean(label));
      ring.current?.classList.toggle("is-inverted", isDark);
      dot.current?.classList.toggle("is-active", Boolean(label));
      dot.current?.classList.toggle("is-inverted", isDark);
      dot.current?.classList.add("is-visible");
      ring.current?.classList.add("is-visible");
    };
    const leave = () => { dot.current?.classList.remove("is-visible"); ring.current?.classList.remove("is-visible"); };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); root.classList.remove("has-playground-cursor"); };
  }, []);

  return <div className="playground-cursor" aria-hidden="true"><span ref={ring} className="cursor-ring" /><span ref={dot} className="cursor-dot" /></div>;
}
