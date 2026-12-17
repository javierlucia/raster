"use client";

import { useEffect, useRef } from "react";

/**
 * HUD del hero: cruces en las esquinas del área de contenido y dos lecturas
 * en monoespaciada. A la derecha, las coordenadas reales del cursor dentro
 * del hero (se actualizan en requestAnimationFrame, sin re-render de React).
 */
export function HeroHud() {
  const coords = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const out = coords.current;
    const hero = out?.closest<HTMLElement>(".hero");
    if (!out || !hero) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const pad = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, "0");
    const paint = () => {
      raf = 0;
      out.textContent = `x ${pad(x)} · y ${pad(y)}`;
    };
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="hud" aria-hidden="true">
      <span className="hud__cross hud__cross--tl" />
      <span className="hud__cross hud__cross--tr" />
      <span className="hud__cross hud__cross--bl" />
      <span className="hud__cross hud__cross--br" />
      <span className="hud__label hud__label--left">[RASTER_01]</span>
      <span className="hud__label hud__label--right" ref={coords}>
        x 0000 · y 0000
      </span>
    </div>
  );
}
