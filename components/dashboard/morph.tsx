"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Utilidades de "morph" para el panel: cuando cambian los datos, nada salta;
 * todo viaja de su forma anterior a la nueva.
 *
 *  - <Tween value="12.345 €" />: las cifras de un texto cuentan hacia arriba
 *    o hacia abajo hasta su nuevo valor, conservando formato (es-ES),
 *    decimales y unidades. Escribe en el DOM por rAF, sin re-renderizar React.
 *  - useMorph(): interpola cualquier valor (números, series) en el tiempo.
 *
 * Con prefers-reduced-motion el cambio es inmediato.
 */

export const MORPH_MS = 900;
export const ease = (t: number) => 1 - Math.pow(1 - t, 4);

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Cifras dentro de un texto ─────────────────────────────────────────── */
const NUM = /\d[\d.]*(?:,\d+)?/g;
type Tok = { n: number; dec: number };

function tokens(s: string): Tok[] {
  return (s.match(NUM) ?? []).map((t) => {
    const [int, frac = ""] = t.split(",");
    return { n: parseFloat(`${int.replace(/\./g, "")}.${frac || 0}`), dec: frac.length };
  });
}
const fmt = (n: number, dec: number) =>
  n.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec });

function render(template: string, values: number[], toks: Tok[]) {
  let i = 0;
  return template.replace(NUM, () => {
    const t = toks[i];
    const v = values[i++];
    return fmt(t.dec ? v : Math.round(v), t.dec);
  });
}

export function Tween({ value, className }: { value: string | number; className?: string }) {
  const text = String(value);
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number[]>(tokens(text).map((t) => t.n));
  const raf = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    const to = tokens(text);
    const from = shown.current;
    const target = to.map((t) => t.n);
    // Si cambia la forma del texto (otro número de cifras), se cambia sin animar.
    if (from.length !== to.length || reducedMotion() || from.every((v, i) => v === target[i])) {
      shown.current = target;
      el.textContent = text;
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / MORPH_MS));
      shown.current = from.map((f, i) => f + (target[i] - f) * k);
      el.textContent = k >= 1 ? text : render(text, shown.current, to);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [text]);

  return (
    <span ref={ref} className={`tween${className ? ` ${className}` : ""}`}>
      {text}
    </span>
  );
}

/* ── Interpolación genérica de valores ─────────────────────────────────── */
/**
 * Devuelve `target` interpolado en el tiempo desde lo que se mostraba antes.
 * `align` adapta el valor de partida a la forma del nuevo (p. ej. remuestrear
 * una serie de 7 puntos a 30) y `mix` mezcla dos valores con la misma forma.
 */
export function useMorph<T>(target: T, mix: (a: T, b: T, k: number) => T, align: (from: T, to: T) => T = (f) => f): T {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reducedMotion()) {
      current.current = target;
      setShown(target);
      return;
    }
    const from = align(current.current, target);
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / MORPH_MS));
      const v = k >= 1 ? target : mix(from, target, k);
      current.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // mix/align son funciones puras; solo importa el destino.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return shown;
}

export const mixNumber = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Ejecuta un cambio de estado como View Transition (las tarjetas se deslizan a
 * su nuevo sitio). Las tarjetas solo llevan nombre de transición mientras dura
 * (clase vt-cards en <html>), para no partir la captura del panel entero en
 * la transición entre páginas.
 */
export function withViewTransition(update: () => void) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  const html = document.documentElement;
  html.classList.add("vt-cards");
  doc
    .startViewTransition(update)
    .finished.finally(() => html.classList.remove("vt-cards"));
}
