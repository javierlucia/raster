/**
 * Banda de píxeles con tramado ordenado (matriz de Bayer 4×4): un color se
 * disuelve hacia el fondo fila a fila. Es el "raster" literal.
 *
 * El tramado de Bayer se repite cada 4 columnas, así que la banda es un
 * patrón SVG de 4 celdas de ancho repetido en horizontal. El píxel mide
 * siempre lo mismo (`cell`), sea cual sea el ancho de pantalla: la banda
 * sigue siendo un separador fino en móvil y en escritorio.
 */

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type Props = {
  /** Lado de cada píxel en px. */
  cell?: number;
  rows?: number;
  /** "down": lleno arriba y se disuelve hacia abajo. "up": lleno abajo. */
  direction?: "down" | "up";
  className?: string;
};

function buildTile(rows: number, direction: "down" | "up"): string {
  let d = "";
  for (let y = 0; y < rows; y++) {
    const t = direction === "down" ? y / (rows - 1) : 1 - y / (rows - 1);
    const density = 1 - t;
    for (let x = 0; x < 4; x++) {
      if (density > (BAYER[y % 4][x] + 0.5) / 16) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

export function PixelBand({ cell = 6, rows = 8, direction = "down", className }: Props) {
  const id = `band-${direction}-${rows}-${cell}`;
  const height = rows * cell;
  return (
    <svg
      className={className}
      width="100%"
      height={height}
      style={{ height }}
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id={id} width={4 * cell} height={height} patternUnits="userSpaceOnUse">
          <path d={buildTile(rows, direction)} transform={`scale(${cell})`} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#${id})`} />
    </svg>
  );
}
