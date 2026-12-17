/**
 * Proyectos de la sección "Proyectos".
 * Mientras la lista esté vacía, la página muestra un aviso honesto en su lugar.
 * Añadid solo proyectos reales con un resultado que podáis demostrar.
 *
 * Ejemplo de entrada:
 * {
 *   name: "Gestoría Martínez",
 *   sector: "Asesoría fiscal",
 *   year: 2026,
 *   did: "Portal de clientes para subir documentación y consultar el estado de cada trámite.",
 *   result: "Redujo las llamadas de seguimiento a la mitad en tres meses.",
 *   url: "https://ejemplo.com",
 * }
 */

export type Project = {
  name: string;
  sector: string;
  year: number;
  /** Qué se hizo, en una o dos frases. */
  did: string;
  /** Un resultado concreto y comprobable. */
  result: string;
  url?: string;
};

export const projects: Project[] = [];
