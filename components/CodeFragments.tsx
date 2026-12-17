/**
 * Fragmentos de código que se escriben y se borran sueltos sobre el panel
 * de cierre. Decorativos (aria-hidden). Animación CSS: el ancho crece en
 * pasos de un carácter (--len) con un cursor de bloque al final.
 */

// Posiciones en la franja superior del panel, por encima de la palabra HABLEMOS.
const FRAGMENTS = [
  { text: 'git commit -m "hola"', x: "4%", y: "1.5rem", delay: "0s" },
  { text: "<Hablemos />", x: "36%", y: "3.25rem", delay: "2.4s" },
  { text: "npm run build", x: "62%", y: "1.5rem", delay: "1.2s" },
  { text: "deploy --prod", x: "84%", y: "3.25rem", delay: "3.6s" },
];

export function CodeFragments() {
  return (
    <div className="frags" aria-hidden="true">
      {FRAGMENTS.map((f) => (
        <span
          key={f.text}
          className="frag"
          style={
            {
              left: f.x,
              top: f.y,
              "--len": f.text.length,
              animationDelay: f.delay,
            } as React.CSSProperties
          }
        >
          {f.text}
        </span>
      ))}
    </div>
  );
}
