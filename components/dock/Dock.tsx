"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PixelIcon } from "@/components/PixelIcon";
import { RasterLogo } from "@/components/RasterLogo";
import { RollingValue } from "@/components/RollingValue";
import { PRESETS, usePanel } from "@/components/dashboard/PanelState";
import { Tween } from "@/components/dashboard/morph";
import { CHROME, type ChromeSection } from "@/lib/chrome";
import type { Range } from "@/lib/dashboardData";

/**
 * Dock flotante único de la web. Vive en el layout, así que es el MISMO
 * elemento en la landing y en el panel: al cambiar de página nunca se
 * desmonta ni parpadea, solo cambia su contenido (la View Transition de la
 * navegación interpola su forma, ver site-dock en globals.css).
 *
 *  - Landing: logo · contador de sección · enlaces con indicador · Hablemos.
 *    Se retira al llegar al cierre (panel HABLEMOS).
 *  - Panel: logo (sale del panel) · periodo con indicador · tipo de negocio ·
 *    paneles.
 */
export function Dock() {
  const path = usePathname();
  const panel = path === "/panel";
  const [hidden, setHidden] = useState(false);
  const { leave } = usePanel();

  useEffect(() => setHidden(false), [path]);

  if (path !== "/" && !panel) return null;

  function onLogo(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!panel || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    leave("/");
  }

  return (
    <nav
      className={`dock${panel ? " dash-dock" : ""}`}
      aria-label={panel ? "Controles del panel" : "Principal"}
      data-hidden={hidden}
      inert={hidden}
    >
      <a
        href={panel ? "/" : "#inicio"}
        className="dock__logo"
        aria-label={panel ? "Raster, volver a la web" : "Raster, volver al inicio"}
        onClick={onLogo}
      >
        <RasterLogo />
      </a>
      {panel ? <PanelItems /> : <LandingItems sections={CHROME} onHidden={setHidden} />}
    </nav>
  );
}

/** Indicador que se desliza bajo el elemento activo o el que tiene el ratón. */
function useIndicator(selector: string | null) {
  const listRef = useRef<HTMLUListElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const place = useCallback(() => {
    const list = listRef.current;
    const ind = indRef.current;
    if (!list || !ind) return;
    const el = selector ? list.querySelector<HTMLElement>(selector) : null;
    if (!el) {
      ind.style.opacity = "0";
      return;
    }
    // offsetLeft es relativo a la lista; el indicador se posiciona respecto a
    // .dock__nav (que tiene padding), así que se suma el desplazamiento de la lista.
    ind.style.opacity = "1";
    ind.style.transform = `translateX(${list.offsetLeft + el.offsetLeft}px)`;
    ind.style.width = `${el.offsetWidth}px`;
  }, [selector]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place).catch(() => {});
    return () => window.removeEventListener("resize", place);
  }, [place]);
  return { listRef, indRef };
}

/* ── Landing ───────────────────────────────────────────────────────────── */
function LandingItems({ sections, onHidden }: { sections: ChromeSection[]; onHidden: (h: boolean) => void }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);
  // Al hacer clic en un enlace, el indicador se queda en el destino mientras
  // la página se desplaza, sin pasar por las secciones intermedias.
  const [pinned, setPinned] = useState<string | null>(null);

  // Sección activa y retirada del dock al llegar al cierre.
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id));
    const closing = document.querySelector<HTMLElement>(".hablemos");
    let raf = 0;
    let lastActive = -1;
    let lastHidden: boolean | null = null;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const probe = vh * 0.4;
      let current = 0;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= probe) current = i;
      });
      if (current !== lastActive) {
        lastActive = current;
        setActive(current);
      }
      const hide = closing ? closing.getBoundingClientRect().top < vh * 0.85 : false;
      if (hide !== lastHidden) {
        lastHidden = hide;
        onHidden(hide);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sections, onHidden]);

  useEffect(() => {
    if (!pinned) return;
    if (sections[active]?.id === pinned) {
      setPinned(null);
      return;
    }
    const release = () => setPinned(null);
    const timer = window.setTimeout(release, 2500);
    window.addEventListener("wheel", release, { passive: true, once: true });
    window.addEventListener("touchstart", release, { passive: true, once: true });
    window.addEventListener("keydown", release, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchstart", release);
      window.removeEventListener("keydown", release);
    };
  }, [pinned, active, sections]);

  const targetId = hovered ?? pinned ?? sections[active]?.id;
  const { listRef, indRef } = useIndicator(targetId ? `a[data-id="${targetId}"]` : null);
  const navItems = sections.map((s, i) => ({ s, i })).filter(({ s }) => s.nav);

  return (
    <>
      <div className="dock__index" aria-hidden="true">
        <RollingValue value={String(active + 1).padStart(2, "0")} />
        <span className="dock__total">/{String(sections.length).padStart(2, "0")}</span>
      </div>

      <div className="dock__nav" onPointerLeave={() => setHovered(null)}>
        <span className="dock__indicator" ref={indRef} aria-hidden="true" />
        <ul className="dock__links" ref={listRef}>
          {navItems.map(({ s, i }) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                data-id={s.id}
                aria-current={i === active ? "location" : undefined}
                onClick={() => setPinned(s.id)}
                onPointerEnter={() => setHovered(s.id)}
                onFocus={() => setHovered(s.id)}
                onBlur={() => setHovered(null)}
              >
                <span className="dock__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <a href="#contacto" className="button button--small button--icon dock__cta">
        <span className="button__icon" aria-hidden="true">
          <PixelIcon name="plus" />
        </span>
        <span className="dock__cta-label">Hablemos</span>
      </a>
    </>
  );
}

/* ── Panel ─────────────────────────────────────────────────────────────── */
export function PresetSelect() {
  const { preset, choosePreset } = usePanel();
  return (
    <select value={PRESETS[preset] ? preset : "personalizado"} onChange={(e) => choosePreset(e.target.value)}>
      {Object.entries(PRESETS).map(([id, p]) => (
        <option key={id} value={id}>
          {p.label}
        </option>
      ))}
      <option value="personalizado" disabled>
        Personalizado
      </option>
    </select>
  );
}

function PanelItems() {
  const { range, setRange, enabled, customOpen, setCustomOpen } = usePanel();
  const [hoverRange, setHoverRange] = useState<Range | null>(null);
  const { listRef, indRef } = useIndicator(`[data-range="${hoverRange ?? range}"]`);

  return (
    <>
      <div className="dock__nav" onPointerLeave={() => setHoverRange(null)}>
        <span className="dock__indicator" ref={indRef} aria-hidden="true" />
        <ul className="dock__links" ref={listRef} role="group" aria-label="Periodo">
          {([7, 30, 90] as Range[]).map((r) => (
            <li key={r}>
              <button
                type="button"
                data-range={r}
                aria-label={`${r} días`}
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                onPointerEnter={() => setHoverRange(r)}
                onFocus={() => setHoverRange(r)}
                onBlur={() => setHoverRange(null)}
              >
                <span className="dock__num" aria-hidden="true">
                  {String(r).padStart(2, "0")}
                </span>
                <span className="dash-dock__word">días</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <label className="dash-dock__preset">
        <span className="sr-only">Tipo de negocio</span>
        <PresetSelect />
      </label>

      <button
        type="button"
        className="button button--small button--icon dock__cta dash-dock__cta"
        aria-expanded={customOpen}
        aria-controls="dash-custom"
        onClick={() => setCustomOpen((v) => !v)}
      >
        <span className="button__icon" aria-hidden="true">
          <PixelIcon name="grid" />
        </span>
        <span className="dash-dock__cta-label">Paneles</span>
        <Tween value={enabled.length} />
      </button>
    </>
  );
}
