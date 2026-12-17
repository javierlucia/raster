"use client";

import { useEffect, useState } from "react";
import { PixelText } from "@/components/PixelText";
import { RollingValue } from "@/components/RollingValue";

/**
 * Ficha "Esta página, medida ahora": lee la Performance API del navegador
 * del visitante y muestra datos reales de esta misma carga. No hay cifras
 * escritas a mano: si el navegador no expone un dato, se muestra "—".
 */

type Metrics = {
  load: string;
  weight: string;
  requests: string;
  thirdParty: string;
};

const EMPTY: Metrics = { load: "—", weight: "—", requests: "—", thirdParty: "—" };

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s`;
}

function formatKB(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("es-ES")} KB`;
}

function measure(): Metrics {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  if (!nav) return EMPTY;

  // Bytes comprimidos de documento + recursos (también cuenta lo servido desde caché).
  const bytes = resources.reduce((sum, r) => sum + (r.encodedBodySize || 0), nav.encodedBodySize || 0);
  const external = resources.filter((r) => {
    try {
      return new URL(r.name).origin !== location.origin;
    } catch {
      return false;
    }
  }).length;

  return {
    load: nav.loadEventEnd > 0 ? formatSeconds(nav.loadEventEnd - nav.startTime) : "—",
    weight: bytes > 0 ? formatKB(bytes) : "—",
    requests: String(resources.length + 1),
    thirdParty: String(external),
  };
}

export function PageMeter() {
  const [m, setM] = useState<Metrics>(EMPTY);

  useEffect(() => {
    // loadEventEnd solo está disponible cuando ha terminado el evento load.
    const run = () => window.setTimeout(() => setM(measure()), 0);
    if (document.readyState === "complete") run();
    else window.addEventListener("load", run, { once: true });
    return () => window.removeEventListener("load", run);
  }, []);

  const rows: [string, string][] = [
    ["Carga completa", m.load],
    ["Peso transferido", m.weight],
    ["Peticiones", m.requests],
    ["Peticiones a terceros", m.thirdParty],
  ];

  return (
    <figure className="meter" aria-labelledby="meter-title">
      <figcaption id="meter-title" className="meter__title">
        <span className="meter__dot" aria-hidden="true" />
        Esta página, medida ahora en tu navegador
      </figcaption>
      <dl className="meter__list" aria-live="polite">
        {rows.map(([label, value]) => (
          <div className="meter__row" key={label}>
            <dt>{label}</dt>
            <dd data-ready={value !== "—"}>
              {/* Mientras mide, un guion; al tener el dato, la cifra rueda hasta su valor. */}
              {value === "—" ? (
                <>
                  <span className="sr-only">Midiendo</span>
                  <PixelText text="-" tight className="meter__px" />
                </>
              ) : (
                <RollingValue value={value} />
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="meter__note">Sin plantillas, sin constructores visuales. Código escrito a mano.</p>
    </figure>
  );
}
