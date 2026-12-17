"use client";

import { useEffect, useRef, useState } from "react";
import type { Bar, Kpi, Point } from "@/lib/dashboardData";
import { Tween, mixNumber, useMorph } from "@/components/dashboard/morph";

/**
 * Piezas de gráfica del panel, en SVG/HTML a mano (sin librerías).
 * Reglas (guía de visualización): marcas finas, rejilla en filete recesivo,
 * un solo eje, colores por función (serie única = acento; categóricas en
 * orden fijo validado; ordinal = rampa naranja validada), texto siempre en
 * tinta de texto, tooltip con cruceta en líneas y tabla equivalente en cada
 * tarjeta (la tabla la pinta Dashboard con los mismos datos).
 */

/** Paleta categórica validada (dark, superficie #1c1512): orden fijo, nunca cíclico. */
export const SERIES = ["var(--accent)", "#3987e5", "#199e70", "#c98500"];
/** Rampa ordinal validada (embudo): de claro a oscuro. */
export const ORDINAL = ["#ffb38a", "#ff7a45", "#e0461f", "#a8331a"];

const nf = (n: number) => n.toLocaleString("es-ES");

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/* ── Tarjetas KPI ──────────────────────────────────────────────────────── */
export function KpiRow({ items }: { items: Kpi[] }) {
  return (
    <dl className="kpis">
      {items.map((k) => {
        const up = k.delta >= 0;
        const good = up === k.upIsGood;
        return (
          <div className="kpi" key={k.label}>
            <dt className="kpi__label">{k.label}</dt>
            <dd className="kpi__value">
              <Tween value={k.value} />
            </dd>
            <dd className={`kpi__delta ${good ? "is-good" : "is-bad"}`}>
              <svg className="kpi__arrow" viewBox="0 0 8 8" aria-hidden="true">
                <path d={up ? "M4 1 7.5 6.5H.5z" : "M4 7 .5 1.5h7z"} fill="currentColor" />
              </svg>
              <span className="sr-only">{up ? "Sube" : "Baja"}</span> <Tween value={`${Math.abs(k.delta).toFixed(1).replace(".", ",")} %`} />
              <span className="kpi__vs"> vs. periodo anterior</span>
            </dd>
            {k.hint && <dd className="kpi__hint">{k.hint}</dd>}
          </div>
        );
      })}
    </dl>
  );
}

/* ── Morph de series: remuestreo a la nueva longitud y mezcla punto a punto ── */
function resample(from: Point[], to: Point[]): Point[] {
  const m = from.length;
  if (!m) return to;
  return to.map((p, i) => {
    const f = to.length > 1 ? (i / (to.length - 1)) * (m - 1) : 0;
    const a = from[Math.floor(f)];
    const b = from[Math.min(m - 1, Math.ceil(f))];
    const k = f - Math.floor(f);
    return { date: p.date, value: a.value + (b.value - a.value) * k, previous: a.previous + (b.previous - a.previous) * k };
  });
}
function mixSeries(a: Point[], b: Point[], k: number): Point[] {
  return b.map((p, i) => ({
    date: p.date,
    value: a[i].value + (p.value - a[i].value) * k,
    previous: a[i].previous + (p.previous - a[i].previous) * k,
  }));
}

/* ── Línea con área, comparación y cruceta ─────────────────────────────── */
export function LineChart({
  data,
  format = nf,
  label,
  focus = null,
  height = 220,
  fill = false,
}: {
  data: Point[];
  format?: (n: number) => string;
  label: string;
  /** Control externo de la cruceta (0-1 a lo ancho); p. ej. el ratón sobre el portátil de la landing. */
  focus?: number | null;
  height?: number;
  /** Ocupa todo el alto disponible de la tarjeta (con `height` como mínimo). */
  fill?: boolean;
}) {
  const [ref, size] = useSize<HTMLDivElement>();
  const width = size.w;
  const [ownHover, setHover] = useState<number | null>(null);
  const hover = focus !== null ? Math.round(Math.max(0, Math.min(1, focus)) * (data.length - 1)) : ownHover;
  const H = fill ? Math.max(height, size.h) : height;
  const pad = { t: 12, r: 8, b: 28, l: 44 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = H - pad.t - pad.b;
  // Morph: la serie y la escala viajan desde lo que se mostraba antes.
  const shown = useMorph(data, mixSeries, resample);
  const max = Math.max(...data.map((d) => Math.max(d.value, d.previous))) * 1.1 || 1;
  const step = (() => {
    const raw = max / 4;
    const mag = 10 ** Math.floor(Math.log10(raw));
    return Math.ceil(raw / mag) * mag;
  })();
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step).filter((t) => t <= max * 1.05);
  const top = useMorph(ticks[ticks.length - 1] || max, mixNumber);
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * w : 0);
  const y = (v: number) => h - (v / top) * h;
  const path = (key: "value" | "previous") => shown.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[key]).toFixed(1)}`).join("");
  const area = `${path("value")}L${x(data.length - 1)} ${h}L0 ${h}Z`;
  const labelEvery = Math.ceil(data.length / 6);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left) / box.width) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  }
  const fmtDate = (iso: string) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <div className={`lc${fill ? " lc--fill" : ""}`}>
      <ul className="legend" aria-hidden="true">
        <li>
          <span className="legend__swatch" style={{ background: "var(--accent)" }} /> Este periodo
        </li>
        <li>
          <span className="legend__swatch legend__swatch--muted" /> Periodo anterior
        </li>
      </ul>
      <div className="lc__plot" ref={ref} style={fill ? undefined : { height: H }}>
      {width > 0 && (
        <svg width={width} height={H} role="img" aria-label={label}>
          <g transform={`translate(${pad.l} ${pad.t})`}>
            {ticks.map((t) => (
              <g key={t} className="lc__tickg">
                <line x1={0} x2={w} y1={y(t)} y2={y(t)} className="lc__grid" />
                <text x={-8} y={y(t)} className="lc__tick" textAnchor="end" dominantBaseline="middle">
                  {t >= 1000 ? `${nf(t / 1000)} k` : nf(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) =>
              i % labelEvery === 0 ? (
                <text key={d.date} x={x(i)} y={h + 18} className="lc__tick lc__date" textAnchor="middle">
                  {fmtDate(d.date)}
                </text>
              ) : null,
            )}
            <path d={area} className="lc__area" />
            <path d={path("previous")} className="lc__prev" />
            <path d={path("value")} className="lc__line" />
            {hover !== null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} className="lc__cross" />
                <circle cx={x(hover)} cy={y(shown[hover]?.value ?? data[hover].value)} r={4.5} className="lc__dot" />
              </g>
            )}
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="transparent"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            />
          </g>
        </svg>
      )}
      </div>
      {hover !== null && width > 0 && (
        <div
          className="tip"
          style={{
            left: Math.min(width - 170, Math.max(0, pad.l + x(hover) + 12)),
            top: pad.t + 28,
          }}
          aria-hidden="true"
        >
          <p className="tip__title">{fmtDate(data[hover].date)}</p>
          <p>
            <span className="legend__swatch" style={{ background: "var(--accent)" }} /> {format(data[hover].value)}
          </p>
          <p className="tip__muted">
            <span className="legend__swatch legend__swatch--muted" /> {format(data[hover].previous)}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Barras ordenadas (una serie → un color) ───────────────────────────── */
export function RankBars({ items, format = nf, total }: { items: Bar[]; format?: (n: number) => string; total?: number }) {
  const max = Math.max(...items.map((i) => i.value)) || 1;
  const all = total ?? items.reduce((a, b) => a + b.value, 0);
  return (
    <ol className="rbars">
      {items.map((it) => (
        <li key={it.label} className="rbar">
          <span className="rbar__label">{it.label}</span>
          <span className="rbar__track" aria-hidden="true">
            <span className="rbar__fill" style={{ width: `${(it.value / max) * 100}%` }} />
          </span>
          <span className="rbar__value">
            <Tween value={format(it.value)} />
            <span className="rbar__pct">
              {" · "}
              <Tween value={`${Math.round((it.value / all) * 100)} %`} />
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ── Barra segmentada (parte de un todo, ≤ 4 partes) ───────────────────── */
export function SegmentBar({ items }: { items: Bar[] }) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  return (
    <div className="seg">
      <div className="seg__bar" aria-hidden="true">
        {items.map((it, i) => (
          <span key={it.label} style={{ flexGrow: it.value, background: SERIES[i] }} title={`${it.label}: ${it.value} %`} />
        ))}
      </div>
      <ul className="seg__legend">
        {items.map((it, i) => (
          <li key={it.label}>
            <span className="legend__swatch" style={{ background: SERIES[i] }} aria-hidden="true" />
            <span className="seg__name">{it.label}</span>
            <span className="seg__val">
              <Tween value={`${Math.round((it.value / total) * 100)} %`} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Embudo (rampa ordinal) ────────────────────────────────────────────── */
export function Funnel({ items }: { items: Bar[] }) {
  const first = items[0]?.value || 1;
  return (
    <ol className="funnel">
      {items.map((it, i) => (
        <li key={it.label} className="funnel__step">
          <div className="funnel__head">
            <span className="funnel__label">{it.label}</span>
            <span className="funnel__value">
              <Tween value={nf(it.value)} />
              <span className="rbar__pct">
                {" · "}
                <Tween value={`${((it.value / first) * 100).toFixed(1).replace(".", ",")} %`} />
              </span>
            </span>
          </div>
          <span className="funnel__track" aria-hidden="true">
            <span
              className="funnel__fill"
              style={{ width: `${Math.max(1.5, (it.value / first) * 100)}%`, background: ORDINAL[i] }}
            />
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ── Mapa de calor día × hora (secuencial, un solo tono) ───────────────── */
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
export function Heatmap({ grid }: { grid: number[][] }) {
  const max = Math.max(...grid.flat()) || 1;
  const [tip, setTip] = useState<{ d: number; h: number; x: number; y: number } | null>(null);
  return (
    <div className="heat" onPointerLeave={() => setTip(null)}>
      <div className="heat__grid" role="img" aria-label="Visitas por día de la semana y hora. Detalle en la vista de tabla.">
        {grid.map((row, d) => (
          <div className="heat__row" key={d}>
            <span className="heat__day">{DAYS[d]}</span>
            {row.map((v, h) => (
              <span
                key={h}
                className="heat__cell"
                style={{ "--a": (v / max).toFixed(3) } as React.CSSProperties}
                onPointerEnter={(e) => {
                  const box = (e.currentTarget.closest(".heat") as HTMLElement).getBoundingClientRect();
                  const c = e.currentTarget.getBoundingClientRect();
                  setTip({ d, h, x: c.left - box.left + c.width / 2, y: c.top - box.top });
                }}
              />
            ))}
          </div>
        ))}
        <div className="heat__row heat__hours" aria-hidden="true">
          <span className="heat__day" />
          {Array.from({ length: 24 }, (_, h) => (
            <span key={h} className="heat__hour">
              {h % 3 === 0 ? h : ""}
            </span>
          ))}
        </div>
      </div>
      <div className="heat__scale" aria-hidden="true">
        <span>Menos</span>
        <span className="heat__ramp" />
        <span>Más</span>
      </div>
      {tip && (
        <div className="tip tip--center" style={{ left: tip.x, top: tip.y - 8 }} aria-hidden="true">
          <p className="tip__title">
            {DAYS[tip.d]} · {String(tip.h).padStart(2, "0")}:00
          </p>
          <p>Índice de visitas: {grid[tip.d][tip.h]}</p>
        </div>
      )}
    </div>
  );
}

/* ── Estado (icono + etiqueta, nunca solo color) ───────────────────────── */
export function StatusBadge({ status }: { status: "good" | "warning" | "critical" }) {
  const text = { good: "Bien", warning: "Mejorable", critical: "Mal" }[status];
  const icon = {
    good: <path d="M2 6.5 4.8 9.2 10 3" fill="none" stroke="currentColor" strokeWidth="2" />,
    warning: <path d="M6 2v5M6 9v1.5" fill="none" stroke="currentColor" strokeWidth="2" />,
    critical: <path d="M3 3l6 6M9 3l-6 6" fill="none" stroke="currentColor" strokeWidth="2" />,
  }[status];
  return (
    <span className={`status status--${status}`}>
      <svg className="status__icon" viewBox="0 0 12 12" aria-hidden="true">
        {icon}
      </svg>
      {text}
    </span>
  );
}

export function Uptime({ days, downMinutes = 4 }: { days: ("good" | "warning")[]; downMinutes?: number }) {
  // Disponibilidad = minutos sin caída / minutos del periodo.
  const total = days.length * 24 * 60;
  const uptime = ((total - downMinutes) / total) * 100;
  return (
    <div className="uptime">
      <p className="uptime__big">
        {uptime.toFixed(2).replace(".", ",")} %
        <span className="uptime__sub"> disponible en 30 días</span>
      </p>
      <ol className="uptime__days" aria-label="Estado de cada día">
        {days.map((d, i) => (
          <li key={i} className={`uptime__day uptime__day--${d}`} title={`Día ${i + 1}: ${d === "good" ? "sin incidencias" : "incidencia breve"}`}>
            <span className="sr-only">
              Día {i + 1}: {d === "good" ? "sin incidencias" : "incidencia breve"}
            </span>
          </li>
        ))}
      </ol>
      <p className="uptime__note">
        <StatusBadge status="warning" /> Día 19: 4 minutos de caída por mantenimiento del servidor.
      </p>
    </div>
  );
}
