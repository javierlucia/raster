import { ImageResponse } from "next/og";

// Imagen para compartir en redes (1200×630). Se genera al compilar.
export const alt = "Raster — Aplicaciones web a medida. Hablas con quien las programa.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Banda de píxeles tramada, igual que la del hero (Bayer 4×4).
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export default function OpengraphImage() {
  const cols = 60;
  const rows = 6;
  const cell = 20;
  const pixels: { x: number; y: number }[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const density = 1 - y / (rows - 1);
      if (density > (BAYER[y % 4][x % 4] + 0.5) / 16) pixels.push({ x, y });
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#120D0B",
          color: "#F3ECE4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", padding: "72px 80px 0" }}>
          {/* Logotipo "Trama": 2×2 cuadrados que menguan en diagonal + palabra. */}
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", position: "relative", width: 48, height: 48 }}>
              <div style={{ position: "absolute", left: 2, top: 2, width: 20, height: 20, background: "#F3ECE4" }} />
              <div style={{ position: "absolute", left: 29, top: 5, width: 14, height: 14, background: "#F3ECE4" }} />
              <div style={{ position: "absolute", left: 5, top: 29, width: 14, height: 14, background: "#F3ECE4" }} />
              <div style={{ position: "absolute", left: 32, top: 32, width: 8, height: 8, background: "#FF4B1F" }} />
            </div>
            <div style={{ fontSize: 40, letterSpacing: -1 }}>Raster</div>
          </div>
          <div style={{ marginTop: 48, fontSize: 76, lineHeight: 1.02, letterSpacing: -2 }}>
            Aplicaciones web a medida.
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.02, letterSpacing: -2, color: "#A89A8F" }}>
            Hablas con quien las programa.
          </div>
        </div>
        <div style={{ display: "flex", position: "relative", width: cols * cell, height: rows * cell }}>
          {pixels.map((p) => (
            <div
              key={`${p.x}-${p.y}`}
              style={{
                position: "absolute",
                left: p.x * cell,
                top: p.y * cell,
                width: cell,
                height: cell,
                background: "#FF4B1F",
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
