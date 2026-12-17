"use client";

import { useEffect } from "react";

/**
 * Da a los elementos con [data-glow] la posición del ratón dentro de ellos,
 * como variables CSS --gx / --gy (px). El CSS decide qué hacer con ella
 * (la mancha cálida de los servicios, el foco de las tarjetas del proceso).
 *
 * Un único listener delegado en el documento, actualizado como mucho una
 * vez por fotograma. Solo con ratón y sin movimiento reducido.
 */
export function PointerGlow() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let el: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${(x - r.left).toFixed(0)}px`);
      el.style.setProperty("--gy", `${(y - r.top).toFixed(0)}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const hit = (e.target as Element | null)?.closest<HTMLElement>("[data-glow]") ?? null;
      if (hit !== el) {
        el?.removeAttribute("data-glow-on");
        el = hit;
        el?.setAttribute("data-glow-on", "");
      }
      if (!el) return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      el?.removeAttribute("data-glow-on");
      el = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
