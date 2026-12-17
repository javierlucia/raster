# Raster — landing

Landing de una sola página hecha con Next.js 16, sin librerías aparte de React y Next.

## Arrancar

```bash
npm install
npm run dev      # desarrollo en http://localhost:3000
npm run build    # compilación de producción
npm start        # sirve la compilación
```

## Qué rellenar antes de publicar

Todo lo pendiente está marcado con `PENDIENTE` en el código.

| Qué | Dónde |
|---|---|
| Dominio y email | `lib/site.ts` (`url`, `email`) |
| Ciudad o país donde trabajáis | `lib/site.ts` (`areaServed`) |
| Nombres, perfiles y fotos de los fundadores | `lib/site.ts` (`founders`). Las fotos van en `public/` (WebP/AVIF, 800×1000) y se indican en `photo` |
| Proyectos reales | `lib/projects.ts`. Mientras la lista esté vacía se muestra un aviso |
| Envío del formulario | variable `CONTACT_WEBHOOK_URL` (ver `app/api/contact/route.ts`) |
| Textos legales | `components/LegalPage.tsx` |

## Estructura

```
app/
  layout.tsx            fuentes, metadatos, JSON-LD
  page.tsx              la landing (secciones en orden)
  globals.css           tokens de diseño y todos los estilos
  api/contact/route.ts  recepción y validación del formulario
  icon.svg              favicon pixelado
  opengraph-image.tsx   imagen para redes, generada al compilar
  robots.ts, sitemap.ts
components/
  PixelLogo.tsx         logotipo "RASTER" en mapa de bits SVG
  PixelBand.tsx         banda tramada (Bayer 4×4) del hero y del pie
  DitherPortrait.tsx    placeholder de foto tramado
  PageMeter.tsx         ficha que mide la propia página en el navegador
  ContactForm.tsx       formulario con estados de envío y error
  Reveal.tsx            aparición sutil al hacer scroll
lib/
  site.ts               datos del estudio (editar aquí)
  projects.ts           proyectos
```

## Diseño

- Colores, escala tipográfica y espaciado son variables CSS al principio de `app/globals.css`.
- Fuentes: Funnel Display (titulares), Geist (texto), Geist Mono (datos). Se autoalojan al compilar con `next/font`.
- La rejilla de fondo es la clase `.raster-bg`.
- Las animaciones respetan `prefers-reduced-motion`.

Comprobado con Lighthouse 13 sobre la compilación de producción: 100 en rendimiento, accesibilidad, buenas prácticas y SEO, en móvil y en escritorio.
