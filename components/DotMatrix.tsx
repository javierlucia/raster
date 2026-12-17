/**
 * Matriz de puntos que se va rellenando en bucle, de abajo arriba, como una
 * barra de carga en una pantalla de matriz: el "en preparación" de Proyectos.
 * Todo CSS (cada punto lleva su retardo en --k). Con movimiento reducido se
 * queda fija con la mitad inferior encendida.
 */

const COLS = 10;
const ROWS = 6;

export function DotMatrix() {
  const dots = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      // Orden de encendido: de abajo arriba y de izquierda a derecha, con algo de vaivén.
      const k = (ROWS - 1 - y) * COLS + (y % 2 ? COLS - 1 - x : x);
      dots.push(
        <circle
          key={`${x}-${y}`}
          className="dots__dot"
          data-low={y >= ROWS / 2}
          cx={x * 10 + 5}
          cy={y * 10 + 5}
          r="3.6"
          style={{ "--k": k } as React.CSSProperties}
        />,
      );
    }
  }
  return (
    <svg className="dots" viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} aria-hidden="true" focusable="false">
      {dots}
    </svg>
  );
}
