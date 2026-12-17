import { RasterLogo } from "@/components/RasterLogo";
import { site } from "@/lib/site";

/**
 * Plantilla común para las páginas legales.
 * PENDIENTE: sustituir el aviso por el texto legal real (responsable, NIF, dirección…).
 */
export function LegalPage({ title }: { title: string }) {
  return (
    <main className="wrap legal">
      <a href="/" className="header__logo legal__home" aria-label="Raster, volver al inicio">
        <RasterLogo />
      </a>
      <h1 className="h2">{title}</h1>
      <p className="legal__text">
        Estamos preparando este texto. Si necesitas cualquier información legal sobre Raster, escríbenos a{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <a href="/" className="text-link">
        Volver al inicio
      </a>
    </main>
  );
}
