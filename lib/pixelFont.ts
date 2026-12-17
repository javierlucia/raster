/**
 * Tipografía pixelada propia de Raster: mapas de bits de 7 filas de alto
 * (más 2 filas superiores reservadas para tildes y la virgulilla de la Ñ).
 * Se dibuja como un único <path> SVG, así que no hay que cargar ninguna fuente.
 *
 * Para añadir un carácter: una entrada con sus 7 filas ("1" = píxel encendido).
 * El ancho de cada glifo es el largo de sus filas.
 */

const BASE: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  J: ["00111", "00001", "00001", "00001", "00001", "10001", "01110"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "10101", "11001", "01110"],
  "1": ["010", "110", "010", "010", "010", "010", "111"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  ",": ["00", "00", "00", "00", "00", "01", "10"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  "-": ["000", "000", "000", "111", "000", "000", "000"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

const ACUTE = ["00010", "00100"];
const ACUTE_NARROW = ["001", "010"];
const TILDE = ["01101", "10010"];
const NONE5 = ["00000", "00000"];

/** Glifo de 9 filas: 2 de acento + 7 de cuerpo. */
export type Glyph = { width: number; rows: string[] };

const cache = new Map<string, Glyph>();

export function glyph(char: string): Glyph {
  const c = char.toUpperCase();
  const hit = cache.get(c);
  if (hit) return hit;

  const accented: Record<string, [string, string[]]> = {
    Á: ["A", ACUTE],
    É: ["E", ACUTE],
    Í: ["I", ACUTE_NARROW],
    Ó: ["O", ACUTE],
    Ú: ["U", ACUTE],
    Ñ: ["N", TILDE],
  };

  let g: Glyph;
  if (accented[c]) {
    const [base, mark] = accented[c];
    const body = BASE[base];
    g = { width: body[0].length, rows: [...mark, ...body] };
  } else {
    const body = BASE[c] ?? BASE[" "];
    const blank = body[0].length === 5 ? NONE5 : [body[0].replace(/1/g, "0"), body[0].replace(/1/g, "0")];
    g = { width: body[0].length, rows: [...blank, ...body] };
  }
  cache.set(c, g);
  return g;
}

/** Si el carácter usa la zona superior de tilde (Á, É, Í, Ó, Ú, Ñ). */
export function hasAccent(char: string): boolean {
  return "ÁÉÍÓÚÑ".includes(char.toUpperCase());
}

/** Ancho total en píxeles de un texto, con 1 píxel de separación entre letras. */
export function measure(text: string): number {
  const chars = [...text];
  return chars.reduce((w, ch) => w + glyph(ch).width, 0) + Math.max(0, chars.length - 1);
}

/**
 * Path SVG del texto. `tight` recorta las 2 filas de acento cuando el texto
 * no las necesita (cifras), para que la caja se ajuste al cuerpo.
 */
export function textPath(text: string, tight = false): { d: string; width: number; height: number } {
  const top = tight ? 2 : 0;
  let x = 0;
  let d = "";
  for (const ch of text) {
    const g = glyph(ch);
    for (let y = top; y < 9; y++) {
      const row = g.rows[y];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === "1") d += `M${x + i} ${y - top}h1v1h-1z`;
      }
    }
    x += g.width + 1;
  }
  return { d, width: Math.max(1, x - 1), height: 9 - top };
}
