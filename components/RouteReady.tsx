"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { markRouteReady } from "@/lib/routeTransition";

/**
 * Avisa a transitionTo() de que la ruta nueva ya está en el DOM. Vive en el
 * layout: sus efectos se ejecutan después de los de la página recién montada.
 */
export function RouteReady() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    markRouteReady();
  }, [pathname]);
  return null;
}
