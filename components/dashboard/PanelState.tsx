"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import type { Range } from "@/lib/dashboardData";
import { withViewTransition } from "@/components/dashboard/morph";
import { reducedMotion, transitionTo } from "@/lib/routeTransition";

/**
 * Estado del panel de resultados, compartido entre el panel (/panel) y el
 * dock, que vive en el layout para no desmontarse nunca al cambiar de página.
 * Va en el layout, así la configuración se conserva al ir y volver.
 */

export const PRESETS: Record<string, { label: string; ids: string[] }> = {
  servicios: {
    label: "Empresa de servicios",
    ids: ["kpi-traffic", "kpi-leads", "visits", "funnel", "interactions", "sources", "devices", "search", "top-pages", "heatmap", "vitals", "realtime", "cities", "uptime"],
  },
  tienda: {
    label: "Tienda online",
    ids: ["kpi-traffic", "kpi-sales", "revenue", "sources", "devices", "new-returning", "search", "top-pages", "vitals", "uptime", "errors", "realtime"],
  },
  restaurante: {
    label: "Restaurante o reservas",
    ids: ["kpi-traffic", "kpi-bookings", "bookings", "heatmap", "interactions", "devices", "cities", "search", "vitals", "realtime"],
  },
  todo: {
    label: "Todas las métricas",
    ids: ["kpi-traffic", "kpi-leads", "kpi-sales", "kpi-bookings", "visits", "revenue", "bookings", "sources", "devices", "new-returning", "funnel", "interactions", "search", "top-pages", "heatmap", "cities", "vitals", "realtime", "uptime", "errors"],
  },
};

const STORE = "raster-panel-demo";
// Salida del panel: cada tarjeta espera LEAVE_STAGGER ms más que la anterior
// (hasta LEAVE_MAX_STAGGER tarjetas) y tarda LEAVE_MS. Debe coincidir con el CSS.
const LEAVE_STAGGER = 35;
const LEAVE_MAX_STAGGER = 10;
const LEAVE_MS = 420;

type PanelState = {
  range: Range;
  setRange: (r: Range) => void;
  preset: string;
  enabled: string[];
  choosePreset: (id: string) => void;
  toggle: (id: string) => void;
  customOpen: boolean;
  setCustomOpen: (v: boolean | ((v: boolean) => boolean)) => void;
  leaving: boolean;
  /** Sale del panel: tarjetas en cascada y luego navega a `href` sin recargar. */
  leave: (href: string) => void;
};

const Ctx = createContext<PanelState | null>(null);

export function usePanel() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePanel fuera de <PanelProvider>");
  return v;
}

export function PanelProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [range, setRange] = useState<Range>(30);
  const [preset, setPreset] = useState("servicios");
  const [enabled, setEnabled] = useState<string[]>(PRESETS.servicios.ids);
  const [customOpen, setCustomOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // Configuración guardada en este navegador (comodidad de la demo).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null");
      if (saved?.enabled?.length) {
        setEnabled(saved.enabled);
        setPreset(saved.preset ?? "personalizado");
        if ([7, 30, 90].includes(saved.range)) setRange(saved.range);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify({ enabled, preset, range }));
    } catch {}
  }, [enabled, preset, range]);

  // Cambios de paneles como View Transition: las tarjetas se deslizan a su sitio.
  const morph = (fn: () => void) => withViewTransition(() => flushSync(fn));
  const choosePreset = (id: string) =>
    morph(() => {
      setPreset(id);
      if (PRESETS[id]) setEnabled(PRESETS[id].ids);
    });
  const toggle = (id: string) =>
    morph(() => {
      setPreset("personalizado");
      setEnabled((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
    });

  // Precarga de las dos rutas para que el cambio sea inmediato.
  useEffect(() => {
    router.prefetch("/");
    router.prefetch("/panel");
  }, [router]);

  const leave = useCallback(
    (href: string) => {
      if (leaving) return;
      if (reducedMotion()) {
        router.push(href);
        return;
      }
      setLeaving(true);
      setCustomOpen(false);
      document.documentElement.classList.add("dash-leaving");
      const cards = document.querySelectorAll(".dash .card").length;
      const total = Math.min(cards, LEAVE_MAX_STAGGER) * LEAVE_STAGGER + LEAVE_MS;
      window.setTimeout(() => {
        transitionTo(router, href).finally(() => {
          setLeaving(false);
          document.documentElement.classList.remove("dash-leaving");
        });
      }, total);
    },
    [leaving, router],
  );

  return (
    <Ctx.Provider
      value={{ range, setRange, preset, enabled, choosePreset, toggle, customOpen, setCustomOpen, leaving, leave }}
    >
      {children}
    </Ctx.Provider>
  );
}
