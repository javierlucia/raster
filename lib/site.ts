/**
 * Datos del estudio. Todo lo que aparece entre corchetes es un hueco
 * pendiente de rellenar con información real antes de publicar.
 * La página, los metadatos y el JSON-LD leen de aquí: cambiad solo este archivo.
 */

export const site = {
  name: "Raster",
  // PENDIENTE: dominio definitivo (se usa en canonical, Open Graph, sitemap y JSON-LD).
  url: "https://raster.dev",
  // PENDIENTE: email real de contacto.
  email: "hola@raster.dev",
  title: "Raster — Aplicaciones web a medida para empresas",
  description:
    "Estudio de dos ingenieros. Diseñamos, programamos y posicionamos aplicaciones web a medida para empresas, sin plantillas y sin intermediarios.",
  // PENDIENTE: ciudad/país donde trabajáis (aparece en el JSON-LD).
  areaServed: "España",
  locale: "es_ES",
} as const;

export type Founder = {
  name: string;
  role: string;
  /** 2-3 líneas sobre la persona, en primera persona del plural o tercera. */
  bio: string;
  /** Lo que escribe en el día a día. Se muestra en monoespaciada. */
  stack: string;
  initials: string;
  /** Ruta a la foto en /public (WebP o AVIF, 800×1000). Vacío = placeholder. */
  photo?: string;
};

// PENDIENTE: nombres, perfiles y fotos reales.
export const founders: Founder[] = [
  {
    name: "[Nombre 1]",
    role: "Ingeniero informático",
    bio: "[Perfil real, p. ej.: 8 años en backend y arquitectura.] Diseña la estructura de cada aplicación para que aguante el crecimiento y sea fácil de mantener.",
    stack: "Arquitectura · Backend · Bases de datos",
    initials: "N1",
  },
  {
    name: "[Nombre 2]",
    role: "Desarrollador de aplicaciones web",
    bio: "[Perfil real.] Convierte el diseño en pantallas rápidas y accesibles, y se ocupa de que Google entienda cada página.",
    stack: "Frontend · Interfaces · SEO técnico",
    initials: "N2",
  },
];
