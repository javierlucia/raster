"use client";

import { useEffect } from "react";

/**
 * Aparición al hacer scroll para los elementos con [data-reveal]: suben y se
 * "disuelven" a nítido (opacidad + desenfoque), escalonados con --d.
 *
 * - El contenido es visible por defecto: sin JS o con movimiento reducido
 *   no se oculta nada.
 * - Solo se aparcan los elementos que al cargar están por debajo de la
 *   pantalla, así nunca parpadea lo que ya se ve.
 * - Cada elemento aparece una sola vez y deja de observarse.
 */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const vh = window.innerHeight;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.classList.remove("is-pending");
          io.unobserve(el);
          // Quita will-change al terminar para no retener capas de GPU.
          el.addEventListener("transitionend", () => el.classList.add("is-done"), { once: true });
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    for (const el of els) {
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add("is-pending");
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, []);

  return null;
}
