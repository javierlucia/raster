import Image from "next/image";
import { BootConsole } from "@/components/BootConsole";
import { ContactForm } from "@/components/ContactForm";
import { CodeFragments } from "@/components/CodeFragments";
import { DotMatrix } from "@/components/DotMatrix";
import { HeroCanvas } from "@/components/HeroCanvas";
import { HeroHud } from "@/components/HeroHud";
import { LivePortrait } from "@/components/LivePortrait";
import { PageMeter } from "@/components/PageMeter";
import { PanelLaptop } from "@/components/PanelLaptop";
import { PointerGlow } from "@/components/PointerGlow";
import { PixelBand } from "@/components/PixelBand";
import { RasterLogo } from "@/components/RasterLogo";
import { Reveal } from "@/components/Reveal";
import { ServicesAside } from "@/components/ServicesAside";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SiteChrome } from "@/components/SiteChrome";
import { CHROME } from "@/lib/chrome";
import { PixelIcon, type IconName } from "@/components/PixelIcon";
import { PixelText } from "@/components/PixelText";
import { TileTitle } from "@/components/TileTitle";
import { projects } from "@/lib/projects";
import { founders, site } from "@/lib/site";


/** Frase del equipo, palabra a palabra (las últimas, en acento). */
const STATEMENT = "Cuando nos escribes, te responde una de estas dos personas.";
const STATEMENT_ACCENT = "Las mismas que escriben el código.";

const SERVICES: { title: string; icon: IconName; text: string; includes: string[] }[] = [
  {
    title: "Desarrollo de aplicaciones web",
    icon: "code",
    text: "Construimos la herramienta que tu empresa necesita: un portal para clientes, un panel de gestión, un sistema de reservas o una web conectada con lo que ya usas. Recibes una aplicación rápida, con el código documentado y a tu nombre, que cualquier otro desarrollador podrá entender.",
    includes: ["Código fuente en propiedad", "Documentación", "Pruebas automáticas", "Puesta en servidor"],
  },
  {
    title: "SEO técnico",
    icon: "search",
    text: "Hacemos que Google entienda tu web y que cargue rápido: estructura, velocidad, datos estructurados e indexación. Te entregamos un informe claro con lo que estaba mal y lo que hemos corregido. No prometemos primeras posiciones: nadie puede garantizarlas.",
    includes: ["Auditoría", "Correcciones aplicadas", "Core Web Vitals", "Informe en lenguaje llano"],
  },
  {
    title: "Diseño propio",
    icon: "grid",
    text: "Diseñamos cada pantalla desde cero para tu negocio y para quien la va a usar. Nada de plantillas compradas que comparten otras mil webs. Antes de escribir una línea de código, ves el diseño y lo apruebas.",
    includes: ["Diseño de pantallas", "Versión móvil", "Prototipo navegable", "Guía de estilo"],
  },
];

const STEPS = [
  {
    title: "Conversación",
    text: "Una primera llamada. Nos cuentas qué necesitas y qué ha fallado antes. Si no somos los adecuados, te lo decimos.",
    gets: "Una respuesta clara, sin compromiso.",
  },
  {
    title: "Propuesta",
    text: "Te enviamos por escrito qué vamos a construir, en qué orden, cuánto cuesta y cuándo lo tendrás.",
    gets: "Alcance, presupuesto y calendario.",
  },
  {
    title: "Desarrollo con entregas",
    text: "Trabajamos por partes. En cada entrega ves algo funcionando y nos das tu opinión antes de seguir.",
    gets: "Versiones que puedes probar.",
  },
  {
    title: "Lanzamiento y mantenimiento",
    text: "Publicamos, comprobamos que todo funciona en el mundo real y seguimos ahí para actualizaciones y mejoras.",
    gets: "Tu aplicación en marcha y alguien a quien llamar.",
  },
];


/** Lo que enseña el panel de resultados (sección #panel). */
const PANEL_POINTS = [
  "Visitas, contactos y ventas, día a día y comparados con el mes anterior.",
  "Cómo te encuentra la gente en Google y en qué posición sales.",
  "Velocidad y disponibilidad de tu web, con avisos si algo falla.",
  "Paneles según tu negocio: una tienda ve ventas; un restaurante, reservas.",
];

export default function Home() {
  // Se fija al compilar; basta con volver a desplegar una vez al año.
  const year = new Date().getFullYear();

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <BootConsole />
      <SmoothScroll />
      <PointerGlow />
      <Reveal />

      <SiteChrome sections={CHROME} />

      <main id="contenido">
        {/* ── Hero: lienzo rasterizado + titular que se resuelve ─────────── */}
        <section id="inicio" className="hero raster-bg" aria-labelledby="hero-title">
          <HeroCanvas />
          <HeroHud />
          <div className="wrap grid">
            <h1 id="hero-title" className="hero__title">
              <span className="hero__line">Aplicaciones web a medida.</span>
              <span className="hero__line hero__line--soft">Hablas con quien las programa.</span>
            </h1>
            <div className="hero__copy">
              <p className="hero__lead">
                Somos dos ingenieros. Diseñamos, programamos y posicionamos la web de tu empresa: sin plantillas, sin
                comerciales y con código que podrás mantener.
              </p>
              <div className="hero__actions">
                <a href="#contacto" className="button button--icon">
                  <span className="button__icon" aria-hidden="true">
                    <PixelIcon name="arrow" />
                  </span>
                  Cuéntanos tu proyecto
                </a>
                <a href={`mailto:${site.email}`} className="hero__mail">
                  {site.email}
                </a>
              </div>
            </div>
            <div className="hero__meter">
              <PageMeter />
            </div>
          </div>
          <PixelBand className="band band--hero" />
        </section>

        {/* ── Qué hacemos: título en baldosas + lista ────────────────────── */}
        <section id="servicios" className="section" aria-labelledby="servicios-title">
          <div className="wrap">
            <TileTitle id="servicios-title" label="Qué hacemos" lines={["QUÉ", "HACEMOS"]} note="servicios.tsx" />
            <div className="grid services__body">
              <ServicesAside
                intro="Tres cosas, bien hechas y por las mismas dos personas. Así nada se pierde entre departamentos."
                items={SERVICES.map((s) => ({ title: s.title, icon: s.icon }))}
              />
              <ol className="services">
                {SERVICES.map((s) => (
                  <li className="service" key={s.title} data-reveal style={{ "--d": 1 } as React.CSSProperties}>
                    <div className="service__bar" data-glow>
                      <PixelIcon name={s.icon} className="service__icon" />
                      <h3 className="service__title">{s.title}</h3>
                    </div>
                    <p className="service__text">{s.text}</p>
                    <ul className="service__includes" aria-label={`Qué incluye: ${s.title}`}>
                      {s.includes.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── Cómo trabajamos: tarjetas que se apilan ────────────────────── */}
        <PixelBand className="band band--edge" direction="up" cell={4} rows={6} />
        <section id="proceso" className="section section--surface raster-bg" aria-labelledby="proceso-title">
          <div className="wrap">
            <div className="process__head" data-reveal>
              <h2 id="proceso-title" className="h2">
                Cómo trabajamos
              </h2>
              <p className="process__intro">
                Cuatro pasos. Siempre sabes en cuál estamos, qué viene después y con quién hablar.
              </p>
            </div>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li className="step" key={s.title} data-glow data-reveal style={{ "--n": i } as React.CSSProperties}>
                  <PixelText text={String(i + 1).padStart(2, "0")} tight className="step__num" />
                  <div className="step__body">
                    <h3 className="step__title">
                      <span className="sr-only">Paso {i + 1}: </span>
                      {s.title}
                    </h3>
                    <p className="step__text">{s.text}</p>
                    <p className="step__gets">
                      <span>Recibes</span> {s.gets}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <PixelBand className="band band--edge" direction="down" cell={4} rows={6} />

        {/* ── Panel de resultados: presentación + enlace a la demo ───────── */}
        <section id="panel" className="section panel-sec" aria-labelledby="panel-title">
          <div className="wrap grid">
            <div className="panel-sec__copy" data-reveal>
              <h2 id="panel-title" className="h2">
                Tu web, en números.
              </h2>
              <p className="panel-sec__lead">
                Te damos acceso a un panel con lo que pasa en tu web, explicado sin jerga: cuánta gente entra, de
                dónde llega, qué botones pulsa y cuántos acaban escribiéndote.
              </p>
              <ul className="panel-sec__list">
                {PANEL_POINTS.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="panel-sec__preview" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
              <PanelLaptop />
            </div>
          </div>
        </section>

        {/* ── Quiénes somos: baldosas + retratos que siguen la luz ───────── */}
        <section id="equipo" className="section" aria-labelledby="equipo-title">
          <div className="wrap">
            <TileTitle id="equipo-title" label="Quiénes somos" lines={["QUIÉNES", "SOMOS"]} note="equipo.tsx" />
            <p className="team__statement" data-reveal>
              {STATEMENT.split(" ").map((w, i) => (
                <span key={i} className="word" style={{ "--w": i } as React.CSSProperties}>
                  {w}{" "}
                </span>
              ))}
              <em>
                {STATEMENT_ACCENT.split(" ").map((w, i, all) => (
                  <span
                    key={i}
                    className="word"
                    style={{ "--w": i + STATEMENT.split(" ").length } as React.CSSProperties}
                  >
                    {w}
                    {i < all.length - 1 ? " " : ""}
                  </span>
                ))}
              </em>
            </p>
            <ul className="team">
              {founders.map((f, i) => (
                <li className="person" key={f.name} data-reveal style={{ "--d": i * 2 } as React.CSSProperties}>
                  <div className="portrait">
                    {f.photo ? (
                      <Image
                        src={f.photo}
                        alt={`Retrato de ${f.name}`}
                        width={800}
                        height={1000}
                        sizes="(min-width: 768px) 30vw, 90vw"
                        loading="lazy"
                      />
                    ) : (
                      <LivePortrait initials={f.initials} />
                    )}
                  </div>
                  <div className="person__body">
                    <h3 className="person__name">{f.name}</h3>
                    <p className="person__role">{f.role}</p>
                    <p className="person__bio">{f.bio}</p>
                    <p className="person__stack">{f.stack}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Proyectos ──────────────────────────────────────── */}
        <section id="proyectos" className="section section--tight" aria-labelledby="proyectos-title">
          <div className="wrap grid">
            <div className="split__aside">
              <h2 id="proyectos-title" className="h2">
                Proyectos
              </h2>
            </div>
            {projects.length > 0 ? (
              <ul className="projects">
                {projects.map((p) => (
                  <li className="project" key={p.name}>
                    <p className="project__meta">
                      {p.sector} · {p.year}
                    </p>
                    <h3 className="project__name">{p.url ? <a href={p.url}>{p.name}</a> : p.name}</h3>
                    <p>{p.did}</p>
                    <p className="project__result">{p.result}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="projects-empty" data-reveal>
                <DotMatrix />
                <p className="projects-empty__title">Estamos documentando nuestros primeros casos.</p>
                <p>
                  Preferimos no enseñar nada que no podamos explicar con resultados. Mientras tanto, en la primera
                  llamada te enseñamos lo que hemos construido y cómo está hecho por dentro.
                </p>
                <a href="#contacto" className="text-link">
                  Pide una llamada
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ── Contacto: cierre monumental + formulario ───────────────────── */}
        <section id="contacto" className="contact" aria-labelledby="contacto-title">
          <PixelBand className="band band--accent" direction="up" cell={6} rows={8} />
          <div className="hablemos" aria-hidden="true">
            <CodeFragments />
            <div className="wrap">
              <PixelText text="HABLEMOS" tight className="hablemos__px" />
            </div>
          </div>
          <div className="section section--contact">
            <div className="wrap grid">
              <div className="contact__intro" data-reveal>
                <h2 id="contacto-title" className="h2 h2--large">
                  Cuéntanos qué necesitas.
                </h2>
                <p className="contact__text">
                  Te contesta {founders[0].name} o {founders[1].name}, no un comercial. Si lo prefieres, escríbenos
                  directamente:
                </p>
                <a className="contact__mail" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </div>
              <div className="contact__form" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
                <ContactForm email={site.email} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer__inner">
          <RasterLogo className="rlogo--footer" />
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <ul className="footer__legal">
            <li>
              <a href="/aviso-legal">Aviso legal</a>
            </li>
            <li>
              <a href="/privacidad">Privacidad</a>
            </li>
          </ul>
          <p className="footer__year">© {year} Raster</p>
        </div>
      </footer>
    </>
  );
}
