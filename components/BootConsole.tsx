"use client";

import { useEffect } from "react";

/**
 * Arranque tipo consola: "compila" la página en ~1,3 s la primera vez que se
 * visita en la sesión. Toda la animación es CSS (funciona sin JS y se oculta
 * sola); este componente solo permite saltarla con un clic o una tecla.
 * No aparece con prefers-reduced-motion ni en visitas posteriores de la sesión
 * (lo decide el script en línea de layout.tsx añadiendo la clase `no-boot`).
 */

const LINES: [string, string][] = [
  ["$ raster build --para tu-empresa", ""],
  ["[ok] diseño", "0 plantillas"],
  ["[ok] código", "escrito a mano"],
  ["[ok] seo técnico", "datos estructurados"],
  ["[ok] rendimiento", "medido en tu navegador"],
  ["→ listo", "hablas con quien lo ha programado"],
];

export function BootConsole() {
  useEffect(() => {
    const skip = () => document.documentElement.classList.add("no-boot");
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("pointerdown", skip, { once: true });
    // Una vez vista, no se repite: al volver del panel (sin recargar) este
    // componente se monta de nuevo y su animación CSS arrancaría otra vez.
    const done = window.setTimeout(skip, 2500);
    return () => {
      window.clearTimeout(done);
      skip();
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, []);

  return (
    <div className="boot" aria-hidden="true">
      <div className="boot__frame">
        <p className="boot__tab">build.log</p>
        <ol className="boot__lines">
          {LINES.map(([cmd, comment], i) => (
            <li key={i} className="boot__line" style={{ "--l": i } as React.CSSProperties}>
              <span className="boot__num">{String(i + 1).padStart(3, "0")}</span>
              <span className="boot__cmd">{cmd}</span>
              {comment && <span className="boot__comment">// {comment}</span>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
