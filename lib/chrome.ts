/** Secciones de la landing que recorren la cabecera, el dock y la consola. */
export type ChromeSection = {
  id: string;
  file: string;
  label: string;
  /** Si aparece en el dock. */
  nav?: boolean;
};

export const CHROME: ChromeSection[] = [
  { id: "inicio", file: "hero.tsx", label: "Inicio" },
  { id: "servicios", file: "servicios.tsx", label: "Servicios", nav: true },
  { id: "proceso", file: "proceso.tsx", label: "Proceso", nav: true },
  { id: "panel", file: "panel.tsx", label: "Panel", nav: true },
  { id: "equipo", file: "equipo.tsx", label: "Equipo", nav: true },
  { id: "proyectos", file: "proyectos.tsx", label: "Proyectos" },
  { id: "contacto", file: "contacto.tsx", label: "Contacto" },
];
