import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";

/**
 * Demo del panel de resultados para clientes. Página aparte de la landing,
 * enlazada desde la sección #panel. Datos sintéticos: no se indexa.
 */
export const metadata: Metadata = {
  title: "Demo del panel de resultados — Raster",
  description: "Así es el panel con el que nuestros clientes siguen las visitas, contactos y ventas de su web. Datos de demostración.",
  alternates: { canonical: "/panel" },
  robots: { index: false, follow: true },
};

export default function PanelPage() {
  return (
    <>
      <a className="skip" href="#panel-main">
        Saltar al panel
      </a>
      <div id="panel-main">
        <Dashboard />
      </div>
    </>
  );
}
