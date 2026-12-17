"use client";

import { useEffect, useRef, useState } from "react";
import type { ChromeSection } from "@/lib/chrome";

/**
 * Cabecera de recorrido de la landing (fina): ruta de la sección actual y una
 * barra segmentada (un tramo por sección) que se llena según avanzas.
 *
 * El dock de abajo ya no vive aquí: está en el layout (components/dock) para
 * no desmontarse al ir al panel y volver.
 *
 * El scroll se lee en requestAnimationFrame y las barras se actualizan con
 * variables CSS, sin re-renderizar React en cada fotograma.
 */
export function SiteChrome({ sections }: { sections: ChromeSection[] }) {
  const [active, setActive] = useState(0);
  const segRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id));
    let raf = 0;
    let lastActive = -1;
    const update = () => {
      raf = 0;
      const probe = window.innerHeight * 0.4;
      let current = 0;
      els.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (probe - r.top) / r.height));
        segRefs.current[i]?.style.setProperty("--p", p.toFixed(3));
        if (r.top <= probe) current = i;
      });
      if (current !== lastActive) {
        lastActive = current;
        setActive(current);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections]);

  const current = sections[active];

  return (
    <header className="header">
      <div className="wrap header__inner">
        <p className="header__path" aria-hidden="true">
          <span className="header__root">raster /</span>
          <span className="header__index">{String(active + 1).padStart(2, "0")}</span>
          <span key={current.file} className="header__file">
            {current.file}
          </span>
        </p>
      </div>
      <ol className="trail" aria-hidden="true">
        {sections.map((s, i) => (
          <li
            key={s.id}
            className="trail__seg"
            data-active={i === active}
            ref={(el) => {
              segRefs.current[i] = el;
            }}
          >
            <span className="trail__label">{s.label}</span>
          </li>
        ))}
      </ol>
    </header>
  );
}
