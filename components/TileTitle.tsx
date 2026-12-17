import { glyph, hasAccent } from "@/lib/pixelFont";
import { PixelText } from "@/components/PixelText";

/**
 * Título de sección en la retícula: cada letra ocupa una baldosa de la
 * cuadrícula de 12 columnas, con cruces en las intersecciones.
 * El <h2> contiene el texto real (oculto visualmente) para lectores de
 * pantalla y buscadores; las baldosas son decorativas.
 *
 * `note` se coloca en las baldosas vacías de la última fila: una anotación
 * de consola cuyo indicador se completa al hacer scroll.
 */
export function TileTitle({
  id,
  lines,
  label,
  note,
}: {
  id: string;
  /** Una palabra por fila, en mayúsculas. Máximo 12 caracteres por fila. */
  lines: string[];
  label: string;
  note?: string;
}) {
  const COLS = 12;
  return (
    <div className="tiles">
      <h2 id={id} className="sr-only">
        {label}
      </h2>
      <div className="tiles__grid" aria-hidden="true">
        {lines.map((line, r) => {
          const chars = [...line];
          const isLast = r === lines.length - 1;
          const free = COLS - chars.length;
          return (
            <div className="tiles__row" key={line + r}>
              {chars.map((ch, i) => (
                <div className="tile" key={i} style={{ "--i": i + r * 3 } as React.CSSProperties}>
                  {ch.trim() && (
                    // Las letras sin tilde se dibujan sin la zona de acento para quedar
                    // centradas; las acentuadas suben esa zona por encima del centro.
                    <span className="tile__in" data-reveal style={{ "--d": i + r * 2 } as React.CSSProperties}>
                      <PixelText
                        text={ch}
                        tight={!hasAccent(ch)}
                        className={`tile__glyph${hasAccent(ch) ? " tile__glyph--tall" : ""}${glyph(ch).width < 5 ? " tile__glyph--narrow" : ""}`}
                      />
                    </span>
                  )}
                </div>
              ))}
              {Array.from({ length: free }).map((_, i) =>
                isLast && note && i === free - Math.min(free, 4) ? (
                  <div className="tile tile--note" key={`n${i}`} style={{ gridColumn: `span ${Math.min(free, 4)}` }}>
                    <span className="tile__note">{note}</span>
                    <span className="tile__progress" />
                  </div>
                ) : isLast && note && i > free - Math.min(free, 4) ? null : (
                  <div className="tile tile--empty" key={`e${i}`} />
                ),
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
