"use client";

import { useRouter } from "next/navigation";
import { transitionTo } from "@/lib/routeTransition";
import { useEffect, useRef, useState } from "react";
import { buildData } from "@/lib/dashboardData";
import { KpiRow, LineChart, RankBars, SegmentBar } from "@/components/dashboard/charts";
import { PixelIcon } from "@/components/PixelIcon";
import { PixelText } from "@/components/PixelText";
import { RasterLogo } from "@/components/RasterLogo";

/**
 * Portátil en 3D (CSS 3D: tapa con grosor y base con teclado) con el panel
 * de resultados en pantalla (sección #panel).
 * - Todo el portátil es un enlace a la demo (/panel).
 * - Mientras el ratón está en la sección, el portátil se inclina un poco en 3D
 *   hacia él (pocos grados y con inercia lenta) y la cruceta de la gráfica sigue su posición
 *   horizontal; además, la sección enciende una retícula de puntos alrededor
 *   del cursor (variables --mx/--my en la sección).
 * - Tras 2 s con el ratón encima (al momento con el foco de teclado) la
 *   pantalla "cambia": un barrido de líneas de escaneo muestra «Accede a la
 *   demo». Antes de eso se ve cómo el panel reacciona al ratón.
 * Solo con ratón y sin movimiento reducido; si no, queda en su pose de reposo.
 *
 * La pantalla se maqueta a UI_W × UI_H px y se escala para caber. Usa las
 * mismas tarjetas, gráficas y estilos compactos que /panel (clase .dash-mini),
 * así el panel en miniatura es el mismo que el de verdad.
 */

const demo = buildData(30);

/**
 * Teclado español sobre una rejilla de 30 medias unidades por fila
 * (tecla normal = 2). Cada entrada: [etiqueta, ancho].
 */
const KEYS: [string, number][] = [
  ["º", 2], ["1", 2], ["2", 2], ["3", 2], ["4", 2], ["5", 2], ["6", 2], ["7", 2], ["8", 2], ["9", 2], ["0", 2], ["'", 2], ["¡", 2], ["borrar", 4],
  ["tab", 3], ["Q", 2], ["W", 2], ["E", 2], ["R", 2], ["T", 2], ["Y", 2], ["U", 2], ["I", 2], ["O", 2], ["P", 2], ["`", 2], ["+", 2], ["intro", 3],
  ["bloq", 4], ["A", 2], ["S", 2], ["D", 2], ["F", 2], ["G", 2], ["H", 2], ["J", 2], ["K", 2], ["L", 2], ["Ñ", 2], ["´", 2], ["Ç", 2], ["", 2],
  ["mayús", 3], ["<", 2], ["Z", 2], ["X", 2], ["C", 2], ["V", 2], ["B", 2], ["N", 2], ["M", 2], [",", 2], [".", 2], ["-", 2], ["mayús", 5],
  ["fn", 2], ["ctrl", 2], ["alt", 2], ["cmd", 3], ["", 10], ["cmd", 3], ["alt", 2], ["←", 2], ["↓", 2], ["→", 2],
];
// La pantalla se maqueta a este tamaño (16:10, como un portátil) y se escala.
const UI_W = 1280;
const UI_H = 800;
// Pose de reposo: visto un poco desde arriba y girado hacia el texto.
const REST = { rx: -16, ry: -20 };

/** Tarjeta del panel en miniatura: mismas clases que las de /panel. */
function MiniCard({ className, title, desc, children }: { className: string; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className={`card ${className}`}>
      <div className="card__head">
        <div>
          <p className="card__title">{title}</p>
          <p className="card__desc">{desc}</p>
        </div>
      </div>
      <div className="card__body">{children}</div>
    </div>
  );
}

export function PanelLaptop() {
  const router = useRouter();
  const linkRef = useRef<HTMLAnchorElement>(null);
  const displayRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [focus, setFocus] = useState<number | null>(null);

  // Escala de la interfaz para que quepa en la pantalla del portátil.
  useEffect(() => {
    const el = displayRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / UI_W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Inclinación 3D y cruceta siguiendo al ratón por toda la sección.
  useEffect(() => {
    const link = linkRef.current;
    const section = link?.closest<HTMLElement>(".panel-sec");
    if (!link || !section) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    link.style.setProperty("--rx", `${REST.rx}deg`);
    link.style.setProperty("--ry", `${REST.ry}deg`);
    if (!fine || reduced) return;

    const cur = { ...REST };
    let target = { ...REST };
    let raf = 0;
    let last = 0;
    let lastFocus = -1;

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(64, now - (last || now)) / 1000;
      last = now;
      const k = 1 - Math.exp(-dt * 4);
      cur.rx += (target.rx - cur.rx) * k;
      cur.ry += (target.ry - cur.ry) * k;
      link.style.setProperty("--rx", `${cur.rx.toFixed(2)}deg`);
      link.style.setProperty("--ry", `${cur.ry.toFixed(2)}deg`);
      // Giro normalizado para que los reflejos del material se desplacen con él.
      link.style.setProperty("--sx", (cur.ry / 24).toFixed(3));
      if (Math.abs(target.rx - cur.rx) > 0.02 || Math.abs(target.ry - cur.ry) > 0.02) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    let moveRaf = 0;
    let pointer = { x: 0, y: 0 };
    const applyMove = () => {
      moveRaf = 0;
      const sr = section.getBoundingClientRect();
      section.style.setProperty("--mx", `${pointer.x - sr.left}px`);
      section.style.setProperty("--my", `${pointer.y - sr.top}px`);
      const r = link.getBoundingClientRect();
      const nx = (pointer.x - (r.left + r.width / 2)) / (sr.width / 2);
      const ny = (pointer.y - (r.top + r.height / 2)) / (sr.height / 2);
      target = {
        rx: REST.rx - Math.max(-1, Math.min(1, ny)) * 3,
        ry: REST.ry + Math.max(-1, Math.min(1, nx)) * 7,
      };
      wake();
      // Cruceta: posición horizontal del ratón sobre el ancho del portátil.
      const f = Math.round(Math.max(0, Math.min(1, (pointer.x - r.left) / r.width)) * 40) / 40;
      if (f !== lastFocus) {
        lastFocus = f;
        setFocus(f);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!moveRaf) moveRaf = requestAnimationFrame(applyMove);
    };
    const onLeave = () => {
      target = { ...REST };
      lastFocus = -1;
      setFocus(null);
      section.style.removeProperty("--mx");
      section.style.removeProperty("--my");
      wake();
    };
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(moveRaf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <a
      ref={linkRef}
      href="/panel"
      className="laptop"
      aria-label="Accede a la demo del panel de resultados"
      onClick={(e) => {
        // Sin recargar: la pantalla del portátil crece hasta ser el panel.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        transitionTo(router, "/panel");
      }}
    >
      <div className="laptop__model">
        {/* Base: tumbada en horizontal (rotateX 90°) con su grosor */}
        <div className="laptop__base" aria-hidden="true">
          <div className="base__top">
            <div className="base__hinge" />
            <div className="base__kb">
              {KEYS.map(([label, span], i) => (
                <span key={i} className="base__key" style={span !== 2 ? { gridColumn: `span ${span}` } : undefined}>
                  {label}
                </span>
              ))}
            </div>
            <div className="base__pad" />
          </div>
          <div className="base__shadow" />
          <div className="base__bottom" />
          <div className="base__front" />
          <div className="base__side base__side--l" />
          <div className="base__side base__side--r" />
        </div>

        {/* Tapa: abierta hacia atrás desde la bisagra, con grosor y trasera */}
        <div className="laptop__lid">
          <div className="lid__back" aria-hidden="true" />
          <div className="lid__edge lid__edge--top" aria-hidden="true" />
          <div className="lid__edge lid__edge--l" aria-hidden="true" />
          <div className="lid__edge lid__edge--r" aria-hidden="true" />
          <div className="lid__face">
            <div className="laptop__display" ref={displayRef}>
              {/* Pantalla 1: el panel actual (mismas tarjetas, gráficas y dock que
                  /panel, maquetado a UI_W px y escalado), con la cruceta siguiendo al ratón */}
              <div className="laptop__ui dash-mini" style={{ width: UI_W, height: UI_H, transform: `scale(${scale})` }} aria-hidden="true">
                <div className="dash-mini__top">
                  <span />
                  <div className="dash__titles">
                    <p className="dash__h1">Panel de resultados</p>
                    <p className="dash__client">Cliente de ejemplo · empresa de reformas</p>
                  </div>
                  <p className="dash__demo">
                    <span className="dash__demo-dot" />
                    Datos de demostración
                  </p>
                </div>
                <div className="dash-mini__grid">
                  <MiniCard className="card--h dash-mini__kpi1" title="Resumen de tráfico" desc="Cuánta gente entra y cuánto se queda.">
                    <KpiRow items={demo.kpiTraffic} />
                  </MiniCard>
                  <MiniCard className="card--h dash-mini__kpi2" title="Contactos" desc="Personas que te escriben o te llaman desde la web.">
                    <KpiRow items={demo.kpiLeads} />
                  </MiniCard>
                  <MiniCard className="card--c dash-mini__chart" title="Visitas por día" desc="Comparadas con el periodo anterior.">
                    <LineChart data={demo.visits} label="Visitas por día" focus={focus} fill />
                  </MiniCard>
                  <MiniCard className="dash-mini__m" title="De dónde llegan" desc="Canales por los que entran las visitas.">
                    <RankBars items={demo.sources} />
                  </MiniCard>
                  <MiniCard className="dash-mini__s" title="Dispositivos" desc="Desde qué se conectan.">
                    <SegmentBar items={demo.devices} />
                  </MiniCard>
                  <MiniCard className="dash-mini__s" title="Ubicación" desc="Ciudades desde las que te visitan.">
                    <RankBars items={demo.cities} />
                  </MiniCard>
                </div>
                {/* Réplica estática del dock (sin la clase .dock: no debe compartir su nombre de transición) */}
                <div className="mini-dock">
                  <span className="dock__logo">
                    <RasterLogo />
                  </span>
                  <span className="dock__nav">
                    <span className="mini-dock__ind" />
                    <span className="mini-dock__opt"><span className="dock__num">07</span>días</span>
                    <span className="mini-dock__opt is-on"><span className="dock__num">30</span>días</span>
                    <span className="mini-dock__opt"><span className="dock__num">90</span>días</span>
                  </span>
                  <span className="mini-dock__preset">Empresa de servicios ▾</span>
                  <span className="button button--small button--icon mini-dock__cta">
                    <span className="button__icon">
                      <PixelIcon name="grid" />
                    </span>
                    Paneles 14
                  </span>
                </div>
              </div>

              {/* Pantalla 2 (al pasar el ratón): bienvenida a la demo */}
              <div className="laptop__cta-screen raster-bg" aria-hidden="true">
                <PixelText text="DEMO" tight className="cta-screen__px" />
                <span className="cta-screen__sub">Panel de resultados · datos de demostración</span>
                <span className="cta-screen__btn">
                  <span className="button__icon">
                    <PixelIcon name="arrow" />
                  </span>
                  Accede a la demo
                </span>
              </div>
              <span className="laptop__glare" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}
