"use client";

/**
 * Navegación entre la landing y el panel SIN recargar el documento.
 *
 * Se navega con el router de Next (en cliente) dentro de una View Transition
 * del mismo documento: el navegador congela la imagen de la página actual,
 * React monta la nueva ruta y, cuando está en el DOM (markRouteReady, que
 * llama <RouteReady /> desde el layout), se interpola de una a otra.
 * Como el documento no se recarga, las fuentes, el CSS, el cursor y el dock
 * (que vive en el layout) siguen ahí: no hay fotogramas de "recarga".
 *
 * Sin soporte de View Transitions o con movimiento reducido: navegación normal
 * del router, igual de instantánea pero sin interpolación.
 */

type Router = { push: (href: string, opts?: { scroll?: boolean }) => void };

let pending: (() => void) | null = null;

/** La nueva ruta ya está montada: la transición puede capturar su estado. */
export function markRouteReady() {
  pending?.();
  pending = null;
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function transitionTo(router: Router, href: string) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || reducedMotion()) {
    router.push(href);
    return Promise.resolve();
  }
  const vt = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        pending = resolve;
        router.push(href);
        // Red de seguridad: si la ruta tarda, no dejar la página congelada.
        window.setTimeout(resolve, 2000);
      }),
  );
  return vt.finished.catch(() => {});
}
