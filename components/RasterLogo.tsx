/**
 * Logotipo de Raster ("Trama"): 2×2 cuadrados que menguan en diagonal, como
 * la trama con la que una imagen se convierte en píxeles; el más pequeño va
 * en acento. Junto a la palabra "Raster" en Funnel Display.
 * El texto accesible lo pone el enlace que lo envuelve (aria-label).
 * Las mismas proporciones están en app/icon.svg y app/opengraph-image.tsx.
 */
export function RasterLogo({ className }: { className?: string }) {
  return (
    <span className={`rlogo${className ? ` ${className}` : ""}`} aria-hidden="true">
      <svg className="rlogo__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="10" height="10" fill="currentColor" />
        <rect x="14.5" y="2.5" width="7" height="7" fill="currentColor" />
        <rect x="2.5" y="14.5" width="7" height="7" fill="currentColor" />
        <rect x="16" y="16" width="4" height="4" fill="var(--accent)" />
      </svg>
      <span className="rlogo__word">Raster</span>
    </span>
  );
}
