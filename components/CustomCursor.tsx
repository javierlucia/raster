"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor propio: un píxel de acento que va exactamente donde está el ratón
 * y una retícula de cuatro esquinas que lo sigue con inercia. Sobre enlaces
 * y botones, la retícula se ajusta al contorno del elemento.
 *
 * Reglas de rendimiento (no tocar sin medir):
 *  - Solo se activa con ratón real: (hover: hover) and (pointer: fine).
 *  - El píxel se mueve en el propio evento pointermove (latencia cero).
 *  - Todo se pinta con transform/opacity (solo composición, sin layout).
 *  - El bucle rAF solo corre mientras la retícula se está moviendo y se
 *    detiene en cuanto llega a su destino.
 *  - Suavizado exponencial dependiente del tiempo real entre fotogramas,
 *    así va igual a 60, 120 o 144 Hz.
 *  - getBoundingClientRect solo al cambiar de elemento o durante el scroll,
 *    como mucho una vez por fotograma.
 *  - El cursor nativo solo se oculta (clase `has-cursor`) tras el primer
 *    movimiento: si algo falla, el usuario conserva el suyo.
 *  - En campos de texto se usa el cursor nativo de texto y el propio se oculta.
 *  - Con prefers-reduced-motion, la retícula va pegada sin inercia.
 */

const BOX = 26; // tamaño de la retícula en reposo
const PAD = 6; // margen alrededor del elemento al ajustarse
const MAX_SNAP = 480; // elementos más anchos que esto no se envuelven
const INTERACTIVE = "a[href], button:not(:disabled), [role='button'], label[for]";
const TEXT_FIELDS = "input:not([type='checkbox']):not([type='radio']):not([type='submit']), textarea, select, [contenteditable='true']";

type Box = { x: number; y: number; w: number; h: number };

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const cornerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const root = rootRef.current;
    const dot = dotRef.current;
    const corners = cornerRefs.current;
    if (!root || !dot || corners.some((c) => !c)) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;

    const pointer = { x: -100, y: -100 };
    const current: Box = { x: -100, y: -100, w: BOX, h: BOX };
    let target: Box = { x: -100, y: -100, w: BOX, h: BOX };
    let snapEl: Element | null = null;
    let raf = 0;
    let last = 0;
    let enabled = false;
    let hidden = true;
    let pressed = false;

    const setHidden = (h: boolean) => {
      if (h === hidden) return;
      hidden = h;
      root.dataset.hidden = String(h);
    };

    // Destino de la retícula: el contorno del elemento o una caja centrada en el puntero.
    const computeTarget = () => {
      if (snapEl && snapEl.isConnected) {
        const r = snapEl.getBoundingClientRect();
        target = { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
      } else {
        const s = pressed ? BOX * 0.7 : BOX;
        target = { x: pointer.x - s / 2, y: pointer.y - s / 2, w: s, h: s };
      }
    };

    const paint = () => {
      const { x, y, w, h } = current;
      const c = 8; // tamaño de cada esquina
      corners[0]!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      corners[1]!.style.transform = `translate3d(${x + w - c}px, ${y}px, 0)`;
      corners[2]!.style.transform = `translate3d(${x}px, ${y + h - c}px, 0)`;
      corners[3]!.style.transform = `translate3d(${x + w - c}px, ${y + h - c}px, 0)`;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(64, now - (last || now)) / 1000;
      last = now;
      computeTarget();
      // Suavizado exponencial independiente de la tasa de refresco.
      const kPos = reduced ? 1 : 1 - Math.exp(-dt * (snapEl ? 16 : 22));
      const kSize = reduced ? 1 : 1 - Math.exp(-dt * 14);
      current.x += (target.x - current.x) * kPos;
      current.y += (target.y - current.y) * kPos;
      current.w += (target.w - current.w) * kSize;
      current.h += (target.h - current.h) * kSize;
      paint();
      const settled =
        Math.abs(target.x - current.x) < 0.1 &&
        Math.abs(target.y - current.y) < 0.1 &&
        Math.abs(target.w - current.w) < 0.1 &&
        Math.abs(target.h - current.h) < 0.1;
      if (!settled) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const setSnap = (el: Element | null) => {
      if (el && el.getBoundingClientRect().width > MAX_SNAP) el = null;
      if (el === snapEl) return;
      snapEl = el;
      root.dataset.state = el ? "snap" : "idle";
      wake();
    };

    // Decide sobre qué está el puntero (también se usa tras hacer scroll).
    const resolve = (el: Element | null) => {
      if (el?.closest(TEXT_FIELDS)) {
        setHidden(true);
        setSnap(null);
        return;
      }
      setHidden(!enabled);
      setSnap(el?.closest(INTERACTIVE) ?? null);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      // El píxel va pegado al ratón en el mismo evento: sin un fotograma de retraso.
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      if (!enabled) {
        enabled = true;
        current.x = pointer.x - BOX / 2;
        current.y = pointer.y - BOX / 2;
        html.classList.add("has-cursor");
        resolve(e.target as Element);
      }
      wake();
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "mouse") resolve(e.target as Element);
    };
    const onDown = () => {
      pressed = true;
      root.dataset.pressed = "true";
      wake();
    };
    const onUp = () => {
      pressed = false;
      root.dataset.pressed = "false";
      wake();
    };
    const onLeave = () => setHidden(true);
    const onEnter = () => enabled && setHidden(false);

    // Al hacer scroll el elemento bajo el puntero cambia sin que el ratón se mueva.
    let scrollRaf = 0;
    const onScroll = () => {
      if (!enabled || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        resolve(document.elementFromPoint(pointer.x, pointer.y));
        wake();
      });
    };

    // Si cambia el tipo de puntero (p. ej. un portátil táctil), se desactiva.
    const onMedia = () => {
      if (!fine.matches) {
        html.classList.remove("has-cursor");
        setHidden(true);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    window.addEventListener("scroll", onScroll, { passive: true });
    fine.addEventListener("change", onMedia);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("scroll", onScroll);
      fine.removeEventListener("change", onMedia);
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" data-hidden="true" data-state="idle" aria-hidden="true">
      {["tl", "tr", "bl", "br"].map((k, i) => (
        <span
          key={k}
          className={`cursor__corner cursor__corner--${k}`}
          ref={(el) => {
            cornerRefs.current[i] = el;
          }}
        />
      ))}
      <span ref={dotRef} className="cursor__dot" />
    </div>
  );
}
