"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Scroll con inercia (Lenis) y navegación por anclas.
 *
 * La página sigue haciendo scroll nativo de verdad (window.scrollY cambia),
 * así que las animaciones ligadas al scroll y la cabecera de recorrido siguen
 * funcionando igual. Solo suaviza rueda/trackpad; el táctil es nativo.
 *
 * Enlaces internos (#servicios…): una sola regla para todas las secciones.
 *  - Si el contenido de la sección cabe en pantalla, queda centrado en vertical
 *    en el espacio bajo la cabecera.
 *  - Si no cabe, su primer contenido queda justo debajo de la cabecera.
 *  El "contenido" es el elemento con [data-anchor] o, si no hay, el .wrap
 *  directo de la sección. Tras llegar, el foco pasa a la sección (teclado y
 *  lectores de pantalla) sin volver a desplazar.
 *
 * Respeta prefers-reduced-motion (Lenis desplaza al instante).
 */
const GAP = 32; // aire entre la cabecera y el contenido cuando no cabe centrado

export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 1,
      autoRaf: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.nodeName === "TEXTAREA" || node.hasAttribute?.("data-lenis-prevent"),
    });

    const targetFor = (id: string): number | null => {
      if (id === "inicio") return 0;
      const sec = document.getElementById(id);
      if (!sec) return null;
      const content =
        sec.querySelector<HTMLElement>("[data-anchor]") ?? sec.querySelector<HTMLElement>(":scope > .wrap") ?? sec;
      const header = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
      const r = content.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const avail = window.innerHeight - header;
      const fits = r.height <= avail - GAP * 2;
      return Math.max(0, fits ? top - header - (avail - r.height) / 2 : top - header - GAP);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const y = targetFor(id);
      if (y === null) return;
      e.preventDefault();
      lenis.scrollTo(y, {
        onComplete: () => {
          const sec = document.getElementById(id);
          if (sec) {
            if (!sec.hasAttribute("tabindex")) sec.setAttribute("tabindex", "-1");
            sec.focus({ preventScroll: true });
          }
        },
      });
      history.replaceState(null, "", `#${id}`);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
