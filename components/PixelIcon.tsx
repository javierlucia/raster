/**
 * Iconos de 7×7 píxeles dibujados a mano, en el mismo trazo que la
 * tipografía pixelada. Decorativos: siempre acompañan a un texto.
 */

const ICONS = {
  plus: ["0001000", "0001000", "0001000", "1111111", "0001000", "0001000", "0001000"],
  arrow: ["0001000", "0000100", "0000010", "1111111", "0000010", "0000100", "0001000"],
  up: ["0001000", "0011100", "0101010", "1001001", "0001000", "0001000", "0001000"],
  // Desarrollo: corchetes de código </>
  code: ["0010000", "0100010", "1000100", "1001000", "1010000", "0100010", "0010000"],
  // SEO: lupa
  search: ["0111000", "1000100", "1000100", "1000100", "0111100", "0000110", "0000011"],
  // Diseño: retícula con un píxel marcado
  grid: ["1111111", "1001001", "1001001", "1111111", "1001111", "1001111", "1111111"],
} as const;

export type IconName = keyof typeof ICONS;

export function PixelIcon({
  name,
  className,
  ...rest
}: { name: IconName; className?: string } & { [data: `data-${string}`]: string | boolean | undefined }) {
  let d = "";
  ICONS[name].forEach((row, y) => {
    [...row].forEach((bit, x) => {
      if (bit === "1") d += `M${x} ${y}h1v1h-1z`;
    });
  });
  return (
    <svg
      className={className}
      viewBox="0 0 7 7"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
      {...rest}
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}
