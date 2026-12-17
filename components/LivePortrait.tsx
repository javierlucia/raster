"use client";

import { useEffect, useRef } from "react";

/**
 * Placeholder de foto interactivo: un busto tramado (Bayer 4×4) que se
 * vuelve a dibujar con la luz en la dirección del cursor. En reposo, la luz
 * viene de arriba a la izquierda. 40×50 celdas escaladas sin suavizado.
 * Con prefers-reduced-motion se queda en la iluminación de reposo.
 * Se sustituye por la foto real cuando `founders[i].photo` exista.
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const W = 40;
const H = 50;

// Máscara de la silueta y normal aproximada de cada celda (precalculadas).
const MASK = new Uint8Array(W * H);
const NX = new Float32Array(W * H);
const NY = new Float32Array(W * H);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const hx = (x - 20) / 8;
    const hy = (y - 18) / 9.5;
    const head = Math.hypot(hx, hy) < 1;
    const neck = x >= 16 && x <= 23 && y >= 25 && y <= 35;
    const bx = (x - 20) / 19;
    const by = (y - 50) / 15;
    const body = Math.hypot(bx, by) < 1 && y >= 33;
    if (head) {
      MASK[i] = 1;
      NX[i] = hx;
      NY[i] = hy;
    } else if (neck) {
      MASK[i] = 2; // sombra bajo la barbilla
      NX[i] = (x - 19.5) / 4;
      NY[i] = 0.2;
    } else if (body) {
      MASK[i] = 1;
      NX[i] = bx;
      NY[i] = by;
    }
  }
}

export function LivePortrait({ initials }: { initials: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const color = getComputedStyle(canvas).color;

    function paint(lx: number, ly: number) {
      ctx!.clearRect(0, 0, W, H);
      ctx!.fillStyle = color;
      const len = Math.hypot(lx, ly) || 1;
      const dx = lx / len;
      const dy = ly / len;
      for (let i = 0; i < W * H; i++) {
        const m = MASK[i];
        if (!m) continue;
        // Lambert simplificado: cuánto mira la superficie hacia la luz.
        let tone = 0.55 + 0.6 * (NX[i] * dx + NY[i] * dy);
        if (m === 2) tone -= 0.3;
        tone = Math.min(1, Math.max(0.1, tone));
        const x = i % W;
        const y = (i / W) | 0;
        if (tone > BAYER[(y % 4) * 4 + (x % 4)]) ctx!.fillRect(x, y, 1, 1);
      }
    }

    paint(-0.8, -0.6);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // La luz sigue al cursor esté donde esté en la página (no solo encima
    // del retrato). Solo se redibuja mientras el retrato está en pantalla.
    let frame = 0;
    let inView = false;
    let last = { x: 0, y: 0 };
    const render = () => {
      frame = 0;
      const r = canvas.getBoundingClientRect();
      // Dirección de la luz: del centro de la cabeza hacia el cursor.
      const lx = (last.x - (r.left + r.width / 2)) / r.width;
      const ly = (last.y - (r.top + r.height * 0.36)) / r.height;
      paint(lx, ly);
    };
    const onMove = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      if (inView && !frame) frame = requestAnimationFrame(render);
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    // Al hacer scroll la posición relativa cambia aunque el ratón no se mueva.
    const onScroll = () => {
      if (inView && !frame) frame = requestAnimationFrame(render);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="portrait__canvas" width={W} height={H} aria-hidden="true" />
      <span className="portrait__initials" aria-hidden="true">
        {initials}
      </span>
    </>
  );
}
