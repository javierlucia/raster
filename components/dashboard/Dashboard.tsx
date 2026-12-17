"use client";

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { Tween, withViewTransition } from "@/components/dashboard/morph";
import { usePanel } from "@/components/dashboard/PanelState";
import { PresetSelect } from "@/components/dock/Dock";
import { buildData, type DashData } from "@/lib/dashboardData";
import {
  Funnel,
  Heatmap,
  KpiRow,
  LineChart,
  RankBars,
  SegmentBar,
  StatusBadge,
  Uptime,
} from "@/components/dashboard/charts";

/**
 * Panel de resultados para clientes — DEMO con datos sintéticos.
 *
 * Es modular: cada métrica es un módulo del registro MODULES. Una plantilla
 * por tipo de negocio (PRESETS, en PanelState.tsx) decide qué módulos se muestran, y el cliente
 * puede añadir o quitar paneles. La selección se recuerda en este navegador
 * (localStorage, solo comodidad de la demo; en producción iría a la cuenta).
 *
 * Para añadir una métrica: un objeto más en MODULES con su `render` y, si es
 * una gráfica, su `table` (la vista de tabla equivalente, para accesibilidad).
 */

type Table = { cols: string[]; rows: (string | number)[][] };
type Module = {
  id: string;
  title: string;
  desc: string;
  group: "Tráfico" | "Captación" | "Ventas" | "Reservas" | "Google" | "Técnico";
  /**
   * s = estrecho, m = ancho, l = fila entera,
   * h = KPIs (en escritorio ancho, columna izquierda apilada),
   * c = gráfica principal (en escritorio ancho, a la derecha de los KPIs, dos filas de alto)
   */
  span: "s" | "m" | "h" | "c" | "l";
  render: (d: DashData) => React.ReactNode;
  table?: (d: DashData) => Table;
};

const nf = (n: number) => n.toLocaleString("es-ES");
const eur = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const pointsTable = (pts: DashData["visits"], fmt = nf): Table => ({
  cols: ["Fecha", "Este periodo", "Periodo anterior"],
  rows: pts.map((p) => [p.date, fmt(p.value), fmt(p.previous)]),
});
const barsTable = (items: { label: string; value: number }[], col = "Valor", fmt = nf): Table => ({
  cols: ["", col],
  rows: items.map((i) => [i.label, fmt(i.value)]),
});

const MODULES: Module[] = [
  {
    id: "kpi-traffic",
    title: "Resumen de tráfico",
    desc: "Cuánta gente entra y cuánto se queda.",
    group: "Tráfico",
    span: "h",
    render: (d) => <KpiRow items={d.kpiTraffic} />,
  },
  {
    id: "kpi-leads",
    title: "Contactos",
    desc: "Personas que te escriben o te llaman desde la web.",
    group: "Captación",
    span: "h",
    render: (d) => <KpiRow items={d.kpiLeads} />,
  },
  {
    id: "kpi-sales",
    title: "Ventas",
    desc: "Lo que factura la tienda online.",
    group: "Ventas",
    span: "h",
    render: (d) => <KpiRow items={d.kpiSales} />,
  },
  {
    id: "kpi-bookings",
    title: "Reservas",
    desc: "Reservas hechas desde la web.",
    group: "Reservas",
    span: "h",
    render: (d) => <KpiRow items={d.kpiBookings} />,
  },
  {
    id: "visits",
    title: "Visitas por día",
    desc: "Comparadas con el periodo anterior.",
    group: "Tráfico",
    span: "c",
    render: (d) => <LineChart data={d.visits} fill label="Visitas por día, este periodo y el anterior" />,
    table: (d) => pointsTable(d.visits),
  },
  {
    id: "revenue",
    title: "Ingresos por día",
    desc: "Ventas de la tienda, comparadas con el periodo anterior.",
    group: "Ventas",
    span: "c",
    render: (d) => <LineChart data={d.revenue} fill format={eur} label="Ingresos por día" />,
    table: (d) => pointsTable(d.revenue, eur),
  },
  {
    id: "bookings",
    title: "Reservas por día",
    desc: "Comparadas con el periodo anterior.",
    group: "Reservas",
    span: "c",
    render: (d) => <LineChart data={d.bookings} fill label="Reservas por día" />,
    table: (d) => pointsTable(d.bookings),
  },
  {
    id: "sources",
    title: "De dónde llegan",
    desc: "Canales por los que entran las visitas.",
    group: "Tráfico",
    span: "m",
    render: (d) => <RankBars items={d.sources} />,
    table: (d) => barsTable(d.sources, "Visitas"),
  },
  {
    id: "devices",
    title: "Dispositivos",
    desc: "Desde qué se conectan.",
    group: "Tráfico",
    span: "s",
    render: (d) => <SegmentBar items={d.devices} />,
    table: (d) => barsTable(d.devices, "%", (n) => `${n} %`),
  },
  {
    id: "new-returning",
    title: "Nuevos y recurrentes",
    desc: "Quién vuelve a tu web.",
    group: "Tráfico",
    span: "s",
    render: (d) => <SegmentBar items={d.newReturning} />,
    table: (d) => barsTable(d.newReturning, "%", (n) => `${n} %`),
  },
  {
    id: "funnel",
    title: "Embudo de contacto",
    desc: "Cuántos avanzan en cada paso hasta escribirte.",
    group: "Captación",
    span: "m",
    render: (d) => <Funnel items={d.funnel} />,
    table: (d) => barsTable(d.funnel, "Personas"),
  },
  {
    id: "interactions",
    title: "Clics e interacciones",
    desc: "Qué botones y enlaces usa la gente.",
    group: "Captación",
    span: "m",
    render: (d) => <RankBars items={d.interactions} />,
    table: (d) => barsTable(d.interactions, "Clics"),
  },
  {
    id: "search",
    title: "Google: búsquedas",
    desc: "Cómo te encuentran en Google (Search Console).",
    group: "Google",
    span: "m",
    render: (d) => (
      <div className="search">
        <KpiRow items={d.search} />
        <table className="dtable">
          <caption className="sr-only">Búsquedas que más visitas traen</caption>
          <thead>
            <tr>
              <th scope="col">Búsqueda</th>
              <th scope="col" className="num">
                Clics
              </th>
              <th scope="col" className="num">
                Posición
              </th>
            </tr>
          </thead>
          <tbody>
            {d.keywords.map((k) => (
              <tr key={k.query}>
                <td>{k.query}</td>
                <td className="num">
                  <Tween value={nf(k.clicks)} />
                </td>
                <td className="num">{k.position.toFixed(1).replace(".", ",")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "top-pages",
    title: "Páginas más vistas",
    desc: "Lo que más interesa de tu web.",
    group: "Tráfico",
    span: "m",
    render: (d) => <RankBars items={d.topPages} />,
    table: (d) => barsTable(d.topPages, "Páginas vistas"),
  },
  {
    id: "heatmap",
    title: "Cuándo te visitan",
    desc: "Visitas por día de la semana y hora.",
    group: "Tráfico",
    span: "m",
    render: (d) => <Heatmap grid={d.heat} />,
    table: (d) => ({
      cols: ["Día", ...Array.from({ length: 24 }, (_, h) => `${h} h`)],
      rows: d.heat.map((row, i) => [["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"][i], ...row]),
    }),
  },
  {
    id: "cities",
    title: "Ubicación",
    desc: "Ciudades desde las que te visitan.",
    group: "Tráfico",
    span: "s",
    render: (d) => <RankBars items={d.cities} />,
    table: (d) => barsTable(d.cities, "Visitas"),
  },
  {
    id: "vitals",
    title: "Velocidad (Core Web Vitals)",
    desc: "Lo que Google mide de la experiencia en tu web.",
    group: "Técnico",
    span: "m",
    render: (d) => (
      <ul className="vitals">
        {d.vitals.map((v) => (
          <li key={v.label} className="vital">
            <span className="vital__label">{v.label}</span>
            <span className="vital__value">{v.value}</span>
            <StatusBadge status={v.status} />
            <span className="vital__thr">{v.threshold}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "realtime",
    title: "Ahora mismo",
    desc: "Actividad en directo.",
    group: "Tráfico",
    span: "m",
    render: (d) => (
      <div className="live">
        <p className="live__now">
          <span className="live__dot" aria-hidden="true" />
          <Tween value={d.realtime.now} />
          <span className="live__sub"> personas en tu web</span>
        </p>
        <ol className="live__events">
          {d.realtime.events.map((e) => (
            <li key={e.time + e.text}>
              <span className="live__time">{e.time}</span>
              {e.text}
            </li>
          ))}
        </ol>
      </div>
    ),
  },
  {
    id: "uptime",
    title: "Disponibilidad",
    desc: "Si tu web ha estado siempre accesible.",
    group: "Técnico",
    span: "m",
    render: (d) => <Uptime days={d.uptimeDays} />,
  },
  {
    id: "errors",
    title: "Enlaces rotos (404)",
    desc: "Páginas que alguien buscó y no existen.",
    group: "Técnico",
    span: "s",
    render: (d) => (
      <ul className="errs">
        {d.errors.map((e) => (
          <li key={e.path}>
            <span className="errs__path">{e.path}</span>
            <span className="errs__hits">{e.hits} visitas</span>
            <span className="errs__from">{e.from}</span>
          </li>
        ))}
      </ul>
    ),
  },
];


function Card({ m, d, i }: { m: Module; d: DashData; i: number }) {
  const [asTable, setAsTable] = useState(false);
  const t = asTable && m.table ? m.table(d) : null;
  return (
    <section
      className={`card card--${m.span}`}
      aria-labelledby={`c-${m.id}`}
      style={{ "--vt": `card-${m.id}`, "--i": i } as React.CSSProperties}
    >
      <header className="card__head">
        <div>
          <h2 id={`c-${m.id}`} className="card__title">
            {m.title}
          </h2>
          <p className="card__desc">{m.desc}</p>
        </div>
        {m.table && (
          <button type="button" className="card__toggle" aria-pressed={asTable} onClick={() => withViewTransition(() => flushSync(() => setAsTable((v) => !v)))}>
            {asTable ? "Ver gráfica" : "Ver tabla"}
          </button>
        )}
      </header>
      <div className="card__body">
        {t ? (
          <div className="dtable-wrap" data-lenis-prevent>
            <table className="dtable">
              <caption className="sr-only">{m.title}</caption>
              <thead>
                <tr>
                  {t.cols.map((c, i) => (
                    <th key={i} scope="col" className={i ? "num" : undefined}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j} className={j ? "num" : undefined}>
                        {typeof c === "number" ? nf(c) : c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          m.render(d)
        )}
      </div>
    </section>
  );
}

export function Dashboard() {
  const { range, enabled, toggle, customOpen, setCustomOpen, leaving, leave } = usePanel();
  const data = useMemo(() => buildData(range), [range]);

  // El desplegable de paneles se cierra con Escape o al pulsar fuera de él y del dock.
  useEffect(() => {
    if (!customOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCustomOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".dock, .dash-pop")) setCustomOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [customOpen, setCustomOpen]);

  // Al salir de la página, el desplegable no debe quedarse abierto.
  useEffect(() => () => setCustomOpen(false), [setCustomOpen]);

  function onBack(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    leave("/#panel");
  }

  const visible = MODULES.filter((m) => enabled.includes(m.id));
  const groups = Array.from(new Set(MODULES.map((m) => m.group)));

  return (
    <div className={`dash${leaving ? " is-leaving" : ""}`}>
      <header className="dash__top">
        <div className="dash__wrap dash__topin">
          <span aria-hidden="true" />
          <div className="dash__titles">
            <h1 className="dash__h1">Panel de resultados</h1>
            <p className="dash__client">Cliente de ejemplo · empresa de reformas</p>
          </div>
          <p className="dash__demo">
            <span className="dash__demo-dot" aria-hidden="true" />
            <span className="dash__long">Datos de demostración</span>
            <span className="dash__short" aria-hidden="true">Demo</span>
          </p>
        </div>
      </header>

      {/* Desplegable de paneles: se abre desde el dock (que vive en el layout). */}
      {customOpen && (
        <div className="dash-pop" style={{ viewTransitionName: "dash-pop" }}>
          <div className="dash-pop__in" id="dash-custom" data-lenis-prevent>
            <label className="dash__select dash-pop__preset">
              <span>Tipo de negocio</span>
              <PresetSelect />
            </label>
            <fieldset className="dash__custom">
              <legend className="sr-only">Paneles visibles</legend>
              {groups.map((g) => (
                <div key={g} className="dash__group">
                  <p className="dash__group-title">{g}</p>
                  {MODULES.filter((m) => m.group === g).map((m) => (
                    <label key={m.id} className="dash__check">
                      <input type="checkbox" checked={enabled.includes(m.id)} onChange={() => toggle(m.id)} />
                      {m.title}
                    </label>
                  ))}
                </div>
              ))}
            </fieldset>
          </div>
        </div>
      )}

      <div className="dash__wrap">

        <main className="dash__grid">
          {visible.length ? (
            visible.map((m, i) => <Card key={m.id} m={m} d={data} i={i} />)
          ) : (
            <p className="dash__empty">
              No hay paneles activos. Elige un tipo de negocio o activa paneles en «Personalizar paneles».
            </p>
          )}
        </main>

        <footer className="dash__foot">
          <p>
            Demo con datos inventados para mostrar cómo sería tu panel. Las métricas reales se conectan a Google
            Analytics, Search Console y a tu tienda o sistema de reservas.
          </p>
          <a href="/#panel" className="text-link" onClick={onBack}>
            Volver a la web
          </a>
        </footer>
      </div>
    </div>
  );
}
