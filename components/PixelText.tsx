import { textPath } from "@/lib/pixelFont";

/**
 * Texto en la tipografía pixelada de Raster, como SVG.
 * Es decorativo: quien lo use debe dejar el texto real accesible al lado
 * (por ejemplo en un <span className="sr-only">).
 */
export function PixelText({
  text,
  className,
  tight = false,
}: {
  text: string;
  className?: string;
  /** Recorta la zona de tildes (útil para cifras). */
  tight?: boolean;
}) {
  const { d, width, height } = textPath(text, tight);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}
