"use client";

import { useEffect, useState } from "react";
import { PixelText } from "@/components/PixelText";
import { glyph } from "@/lib/pixelFont";

/**
 * Cifra que "rueda" hasta su valor, como un cuentakilómetros: cada dígito es
 * una columna 0-9 en la tipografía pixelada que se desplaza hasta el número
 * correcto, con un pequeño escalonado entre columnas. Los caracteres que no
 * son dígitos (coma, unidades) se quedan fijos.
 * El valor real va en un span oculto para lectores de pantalla.
 */

const DIGITS = "0123456789";

export function RollingValue({ value }: { value: string }) {
  const [armed, setArmed] = useState(false);

  // Primer fotograma en 0 y al siguiente se mueve al valor, para que ruede.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setArmed(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  const chars = [...value.toUpperCase()];
  let col = 0;

  return (
    <span className="roll">
      <span className="sr-only">{value}</span>
      {chars.map((ch, i) => {
        const d = DIGITS.indexOf(ch);
        if (d < 0) {
          return (
            <span key={i} className="roll__static" aria-hidden="true">
              {ch.trim() ? <PixelText text={ch} tight className="meter__px" /> : <span className="roll__space" />}
            </span>
          );
        }
        const c = col++;
        return (
          <span key={i} className="roll__col" aria-hidden="true" style={{ "--w": glyph(ch).width } as React.CSSProperties}>
            <span
              className="roll__strip"
              style={
                {
                  "--d": armed ? d : 0,
                  "--c": c,
                } as React.CSSProperties
              }
            >
              {DIGITS.split("").map((n) => (
                <PixelText key={n} text={n} tight className="meter__px" />
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
