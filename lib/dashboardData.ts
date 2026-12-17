/**
 * Datos SINTÉTICOS para la demo del panel de clientes (/panel).
 * Nada de esto es real: se genera con un PRNG con semilla para que cada rango
 * de fechas dé siempre los mismos números. Cuando exista la integración real
 * (Analytics, Search Console, la tienda…), este archivo se sustituye por las
 * llamadas a esas fuentes manteniendo la misma forma de datos.
 */

export type Range = 7 | 30 | 90;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86400000;
// Fecha fija de referencia para que la demo no cambie de un día a otro.
const END = Date.UTC(2026, 11, 16);

export type Point = { date: string; value: number; previous: number };

function dailySeries(n: number, seed: number, base: number, weekendDip = 0.35): Point[] {
  const r = rng(seed);
  const out: Point[] = [];
  for (let i = 0; i < n; i++) {
    const t = END - (n - 1 - i) * DAY;
    const d = new Date(t);
    const dow = d.getUTCDay();
    const weekend = dow === 0 || dow === 6 ? 1 - weekendDip : 1;
    const trend = 1 + (i / n) * 0.18;
    const noise = 0.85 + r() * 0.3;
    const prevNoise = 0.85 + r() * 0.3;
    out.push({
      date: d.toISOString().slice(0, 10),
      value: Math.round(base * weekend * trend * noise),
      previous: Math.round(base * weekend * 0.9 * prevNoise),
    });
  }
  return out;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (now: number, before: number) => (before ? ((now - before) / before) * 100 : 0);

export type Kpi = { label: string; value: string; delta: number; /** true si subir es bueno */ upIsGood: boolean; hint?: string };
export type Bar = { label: string; value: number };

export function buildData(range: Range) {
  const r = rng(range * 7919);
  const visits = dailySeries(range, range * 31, 420);
  const revenue = dailySeries(range, range * 53, 1850, 0.1);
  const bookings = dailySeries(range, range * 97, 38, -0.45);

  const v = sum(visits.map((p) => p.value));
  const vPrev = sum(visits.map((p) => p.previous));
  const users = Math.round(v * 0.71);
  const pageviews = Math.round(v * 2.38);
  const conversions = Math.round(v * 0.021);
  const convPrev = Math.round(vPrev * 0.019);
  const forms = Math.round(conversions * 0.58);
  const calls = Math.round(conversions * 0.27);
  const whatsapp = conversions - forms - calls;

  const rev = sum(revenue.map((p) => p.value));
  const revPrev = sum(revenue.map((p) => p.previous));
  const orders = Math.round(rev / 64.5);
  const ordersPrev = Math.round(revPrev / 61.2);

  const bk = sum(bookings.map((p) => p.value));
  const bkPrev = sum(bookings.map((p) => p.previous));

  const eur = (n: number) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const num = (n: number) => n.toLocaleString("es-ES");

  const kpiTraffic: Kpi[] = [
    { label: "Visitas", value: num(v), delta: pct(v, vPrev), upIsGood: true },
    { label: "Usuarios únicos", value: num(users), delta: pct(users, vPrev * 0.7), upIsGood: true },
    { label: "Páginas vistas", value: num(pageviews), delta: pct(pageviews, vPrev * 2.31), upIsGood: true },
    { label: "Duración media", value: "2 min 14 s", delta: 6.2, upIsGood: true },
    { label: "Tasa de rebote", value: "41,8 %", delta: -3.4, upIsGood: false },
  ];
  const kpiLeads: Kpi[] = [
    { label: "Contactos recibidos", value: num(conversions), delta: pct(conversions, convPrev), upIsGood: true },
    { label: "Tasa de conversión", value: `${((conversions / v) * 100).toFixed(1).replace(".", ",")} %`, delta: 10.5, upIsGood: true },
    { label: "Formularios enviados", value: num(forms), delta: 12.1, upIsGood: true },
    { label: "Llamadas desde la web", value: num(calls), delta: 4.8, upIsGood: true },
    { label: "Clics en WhatsApp", value: num(whatsapp), delta: 21.3, upIsGood: true },
  ];
  const kpiSales: Kpi[] = [
    { label: "Ingresos", value: eur(rev), delta: pct(rev, revPrev), upIsGood: true },
    { label: "Pedidos", value: num(orders), delta: pct(orders, ordersPrev), upIsGood: true },
    { label: "Ticket medio", value: eur(rev / orders), delta: pct(rev / orders, revPrev / ordersPrev), upIsGood: true },
    { label: "Carritos abandonados", value: "68,2 %", delta: -2.1, upIsGood: false },
  ];
  const kpiBookings: Kpi[] = [
    { label: "Reservas", value: num(bk), delta: pct(bk, bkPrev), upIsGood: true },
    { label: "Personas", value: num(Math.round(bk * 3.1)), delta: pct(bk, bkPrev) + 1.2, upIsGood: true },
    { label: "Ocupación media", value: "74 %", delta: 5.0, upIsGood: true },
    { label: "Cancelaciones", value: num(Math.round(bk * 0.06)), delta: -8.0, upIsGood: false },
  ];

  const sources: Bar[] = [
    { label: "Búsqueda en Google", value: Math.round(v * 0.46) },
    { label: "Directo", value: Math.round(v * 0.21) },
    { label: "Redes sociales", value: Math.round(v * 0.14) },
    { label: "Otras webs", value: Math.round(v * 0.09) },
    { label: "Email", value: Math.round(v * 0.06) },
    { label: "Anuncios", value: Math.round(v * 0.04) },
  ];

  const devices: Bar[] = [
    { label: "Móvil", value: 62 },
    { label: "Escritorio", value: 33 },
    { label: "Tableta", value: 5 },
  ];
  const newReturning: Bar[] = [
    { label: "Nuevos", value: 68 },
    { label: "Recurrentes", value: 32 },
  ];

  const funnel: Bar[] = [
    { label: "Entran en la web", value: v },
    { label: "Ven los servicios", value: Math.round(v * 0.44) },
    { label: "Abren el contacto", value: Math.round(v * 0.07) },
    { label: "Envían el formulario", value: forms },
  ];

  const interactions: Bar[] = [
    { label: "Botón «Pedir presupuesto»", value: Math.round(v * 0.052) },
    { label: "Teléfono", value: calls },
    { label: "WhatsApp", value: whatsapp },
    { label: "Email", value: Math.round(v * 0.006) },
    { label: "Cómo llegar (mapa)", value: Math.round(v * 0.011) },
    { label: "Descarga del catálogo", value: Math.round(v * 0.004) },
  ];

  const topPages = [
    { label: "/", value: Math.round(pageviews * 0.31) },
    { label: "/servicios", value: Math.round(pageviews * 0.18) },
    { label: "/servicios/reformas-integrales", value: Math.round(pageviews * 0.11) },
    { label: "/contacto", value: Math.round(pageviews * 0.08) },
    { label: "/blog/cuanto-cuesta-una-reforma", value: Math.round(pageviews * 0.07) },
    { label: "/sobre-nosotros", value: Math.round(pageviews * 0.04) },
  ];

  const impressions = Math.round(v * 9.4);
  const clicks = Math.round(v * 0.46);
  const search: Kpi[] = [
    { label: "Impresiones en Google", value: num(impressions), delta: 14.2, upIsGood: true },
    { label: "Clics desde Google", value: num(clicks), delta: 9.6, upIsGood: true },
    { label: "CTR medio", value: `${((clicks / impressions) * 100).toFixed(1).replace(".", ",")} %`, delta: -1.1, upIsGood: true },
    { label: "Posición media", value: "8,4", delta: -12.0, upIsGood: false, hint: "Bajar es mejor" },
  ];
  const keywords = [
    { query: "reformas integrales madrid", clicks: Math.round(clicks * 0.14), position: 3.2 },
    { query: "presupuesto reforma cocina", clicks: Math.round(clicks * 0.09), position: 5.8 },
    { query: "empresa reformas cerca de mí", clicks: Math.round(clicks * 0.07), position: 4.1 },
    { query: "reforma baño precio", clicks: Math.round(clicks * 0.05), position: 9.6 },
    { query: "cuánto cuesta reformar un piso", clicks: Math.round(clicks * 0.04), position: 7.3 },
  ];

  // Core Web Vitals (umbrales de Google: bueno / mejorable / malo).
  const vitals = [
    { label: "LCP · carga del contenido principal", value: "1,2 s", status: "good" as const, threshold: "Bueno < 2,5 s" },
    { label: "INP · respuesta al interactuar", value: "86 ms", status: "good" as const, threshold: "Bueno < 200 ms" },
    { label: "CLS · estabilidad visual", value: "0,02", status: "good" as const, threshold: "Bueno < 0,1" },
    { label: "TTFB · respuesta del servidor", value: "0,9 s", status: "warning" as const, threshold: "Bueno < 0,8 s" },
  ];

  // Mapa de calor: visitas por día de la semana y hora.
  const heat: number[][] = [];
  for (let d = 0; d < 7; d++) {
    const row: number[] = [];
    for (let h = 0; h < 24; h++) {
      const work = d < 5 ? 1 : 0.55;
      const shape = Math.exp(-((h - 11) ** 2) / 18) + 0.7 * Math.exp(-((h - 19) ** 2) / 10);
      row.push(Math.round((shape * work + r() * 0.12) * 100));
    }
    heat.push(row);
  }

  const cities: Bar[] = [
    { label: "Madrid", value: Math.round(v * 0.38) },
    { label: "Barcelona", value: Math.round(v * 0.12) },
    { label: "Valencia", value: Math.round(v * 0.08) },
    { label: "Sevilla", value: Math.round(v * 0.05) },
    { label: "Toledo", value: Math.round(v * 0.04) },
    { label: "Otras", value: Math.round(v * 0.33) },
  ];

  const realtime = {
    now: 7 + Math.round(r() * 9),
    events: [
      { time: "hace 12 s", text: "Visita en /servicios/reformas-integrales · Madrid · móvil" },
      { time: "hace 48 s", text: "Clic en «Pedir presupuesto»" },
      { time: "hace 1 min", text: "Llegada desde Google: «reforma baño precio»" },
      { time: "hace 3 min", text: "Formulario de contacto enviado" },
      { time: "hace 4 min", text: "Clic en el teléfono · móvil" },
    ],
  };

  // Disponibilidad: 30 días, con una incidencia corta.
  const uptimeDays = Array.from({ length: 30 }, (_, i) => (i === 18 ? "warning" : "good")) as ("good" | "warning")[];

  const errors = [
    { path: "/promo-verano-2025", hits: 41, from: "Enlace antiguo en Instagram" },
    { path: "/servicios/pintura", hits: 12, from: "Página eliminada" },
    { path: "/blog/feed", hits: 7, from: "Bots" },
  ];

  return {
    range,
    visits,
    revenue,
    bookings,
    kpiTraffic,
    kpiLeads,
    kpiSales,
    kpiBookings,
    sources,
    devices,
    newReturning,
    funnel,
    interactions,
    topPages,
    search,
    keywords,
    vitals,
    heat,
    cities,
    realtime,
    uptimeDays,
    errors,
  };
}

export type DashData = ReturnType<typeof buildData>;
