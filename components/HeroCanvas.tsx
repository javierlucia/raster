"use client";

import { useEffect, useRef } from "react";

/**
 * Lienzo rasterizado del hero.
 * - Una onda diagonal recorre la retícula y enciende píxeles con tramado de
 *   Bayer, más intensa a la derecha para no competir con el texto.
 * - El cursor (o el dedo) deja una estela de píxeles naranjas que se apaga sola.
 *
 * Rendimiento: canvas 2D, solo se dibujan las celdas encendidas, ~30 fps,
 * se pausa cuando el hero sale de pantalla o la pestaña está oculta y no
 * arranca hasta que la página ha terminado de cargar.
 * Con prefers-reduced-motion se dibuja un único fotograma estático.
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim() || "#ff4b1f";
    const deep = styles.getPropertyValue("--accent-deep").trim() || "#c8281a";

    let cell = 14;
    let cols = 0;
    let rows = 0;
    let energy = new Float32Array(0);
    let raf = 0;
    let last = 0;
    let visible = true;
    let running = false;
    const start = performance.now();
    const pointer = { x: -1, y: -1, active: false };

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = rect.width < 768 ? 10 : 14;
      cols = Math.ceil(rect.width / cell);
      rows = Math.ceil(rect.height / cell);
      canvas!.width = Math.round(rect.width * dpr);
      canvas!.height = Math.round(rect.height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      energy = new Float32Array(cols * rows);
    }

    function draw(now: number) {
      const t = (now - start) / 1000;
      ctx!.clearRect(0, 0, cols * cell, rows * cell);

      // Estela del cursor: suma energía en un radio de 5 celdas.
      if (pointer.active) {
        const cx = Math.floor(pointer.x / cell);
        const cy = Math.floor(pointer.y / cell);
        const r = 5;
        for (let y = Math.max(0, cy - r); y <= Math.min(rows - 1, cy + r); y++) {
          for (let x = Math.max(0, cx - r); x <= Math.min(cols - 1, cx + r); x++) {
            const d = Math.hypot(x - cx, y - cy) / r;
            if (d < 1) {
              const i = y * cols + x;
              energy[i] = Math.max(energy[i], 1 - d);
            }
          }
        }
      }

      const size = cell - 2;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          energy[i] *= 0.92;

          // Onda diagonal ambiente, ponderada hacia la derecha.
          const weight = Math.min(1, Math.max(0, (x / cols - 0.45) * 2.2));
          const wave = Math.max(0, Math.sin(x * 0.18 + y * 0.32 - t * 1.4));
          const ambient = Math.pow(wave, 6) * 0.55 * weight;

          const v = Math.max(energy[i], ambient);
          if (v <= 0.04) continue;
          if (v > BAYER[(y % 4) * 4 + (x % 4)]) {
            const hot = energy[i] > ambient;
            ctx!.globalAlpha = hot ? 0.75 : 0.32;
            ctx!.fillStyle = hot && v > 0.55 ? accent : deep;
            ctx!.fillRect(x * cell + 1, y * cell + 1, size, size);
          }
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(now: number) {
      if (!visible || document.hidden) {
        running = false;
        return;
      }
      if (now - last > 33) {
        draw(now);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    }

    function play() {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.y >= 0 && pointer.y <= rect.height;
    }
    function onLeave() {
      pointer.active = false;
    }

    function init() {
      resize();
      if (reduced) {
        draw(start + 1200);
        return;
      }
      play();
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
    });
    io.observe(canvas);

    const onVisibility = () => !document.hidden && play();
    document.addEventListener("visibilitychange", onVisibility);

    let ro: ResizeObserver | undefined;
    const boot = () => {
      init();
      ro = new ResizeObserver(() => {
        resize();
        if (reduced) draw(start + 1200);
      });
      ro.observe(canvas);
    };
    // Arranca cuando la página ya ha cargado y el navegador está libre.
    const idle = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(boot, { timeout: 1500 });
      else setTimeout(boot, 200);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero__canvas" aria-hidden="true" />;
}
