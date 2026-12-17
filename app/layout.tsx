import type { Metadata, Viewport } from "next";
import { Funnel_Display, Geist, Geist_Mono } from "next/font/google";
import { founders, site } from "@/lib/site";
import { CustomCursor } from "@/components/CustomCursor";
import { RouteReady } from "@/components/RouteReady";
import { PanelProvider } from "@/components/dashboard/PanelState";
import { Dock } from "@/components/dock/Dock";
import "./globals.css";

// next/font descarga las fuentes al compilar y las sirve desde nuestro dominio
// (autoalojadas, sin peticiones a Google) con font-display: swap.
const display = Funnel_Display({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--nf-display",
  display: "swap",
});
const sans = Geist({ subsets: ["latin"], variable: "--nf-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--nf-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: site.locale,
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#120D0B",
  colorScheme: "dark",
};

// Datos estructurados: ProfessionalService (subtipo de Organization/LocalBusiness).
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  email: site.email,
  description: site.description,
  logo: `${site.url}/icon.svg`,
  areaServed: site.areaServed,
  knowsLanguage: "es",
  founder: founders.map((f) => ({ "@type": "Person", name: f.name, jobTitle: f.role })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servicios",
    itemListElement: [
      "Desarrollo de aplicaciones web a medida",
      "SEO técnico",
      "Diseño de interfaces propio",
    ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
};

// Fuera de la portada (p. ej. si se entra directamente en /panel) tampoco hay
// consola: al pasar a la landing sin recargar no debe aparecer de golpe.
const BOOT_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("raster-boot")||location.pathname!=="/"){d.classList.add("no-boot")}else{sessionStorage.setItem("raster-boot","1")}}catch(e){document.documentElement.classList.add("no-boot")}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* La consola de arranque solo se muestra en la primera visita de la sesión. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          // JSON generado en servidor a partir de lib/site.ts; escapamos "<" por seguridad.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        {/* Cursor, dock y estado del panel viven aquí, fuera de las páginas:
            al navegar entre la landing y el panel no se desmontan. */}
        <PanelProvider>
          <CustomCursor />
          {children}
          <Dock />
          <RouteReady />
        </PanelProvider>
      </body>
    </html>
  );
}
