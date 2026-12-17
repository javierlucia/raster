---
name: Raster
description: Estudio de dos ingenieros que hace aplicaciones web a medida; una landing que se mide a sí misma.
colors:
  bg: "#120d0b"
  surface: "#1c1512"
  line: "#2e2420"
  line-strong: "#73655c"
  text: "#f3ece4"
  text-2: "#a89a8f"
  accent: "#ff4b1f"
  accent-deep: "#c8281a"
  accent-soft: "#ff9a5c"
typography:
  display:
    fontFamily: "Funnel Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 4.4vw, 6rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline-large:
    fontFamily: "Funnel Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.7rem + 3.6vw, 4.75rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Funnel Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, 1.5rem + 2.2vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Funnel Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1.3rem + 0.9vw, 2.125rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title-small:
    fontFamily: "Funnel Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1rem, 0.96rem + 0.18vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  data:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  data-small:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: "0px"
spacing:
  space-1: "0.5rem"
  space-2: "1rem"
  space-3: "1.5rem"
  space-4: "2rem"
  space-5: "3rem"
  space-6: "4rem"
  space-7: "6rem"
  space-8: "clamp(5rem, 3rem + 8vw, 10rem)"
  raster: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.bg}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.text}"
  button-primary-disabled:
    backgroundColor: "{colors.line}"
    textColor: "{colors.text-2}"
  button-small:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.bg}"
    rounded: "{rounded.none}"
    padding: "0.5rem 1rem"
    height: "2.5rem"
  text-link:
    textColor: "{colors.accent}"
  text-link-hover:
    textColor: "{colors.accent-soft}"
  input:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.75rem 0.875rem"
    height: "3rem"
  meter:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.none}"
    padding: "{spacing.space-3}"
  header:
    backgroundColor: "{colors.bg}"
    height: "4.5rem"
---

# Design System: Raster

## Overview

**Creative North Star: "El Banco de Pruebas"**

Raster no promete calidad: la enseña funcionando. La página es un banco de pruebas encendido sobre un fondo negro brasa, con una rejilla fina como papel milimetrado, una ficha que mide la carga real delante del visitante y un único naranja-rojo que marca lo que importa. Todo lo gráfico está construido con píxeles cuadrados reales (logotipo de 5×7, bandas tramadas con Bayer 4×4, retratos en dither), de modo que el nombre "raster" deja de ser una metáfora y pasa a ser el material.

El tono es editorial, sobrio y seguro de sí mismo. Titulares grandes en Funnel Display, texto tranquilo en Geist, y Geist Mono reservada para lo que se puede medir. Esquinas rectas, hairlines y cero sombras: la profundidad sale del cambio de tono entre fondo y superficie, y las transiciones entre ambos se traman en píxeles en vez de cortarse en seco.

Rechazo explícito: la landing de agencia (hero con degradado, tres tarjetas con icono, testimonios), las plantillas compradas y cualquier recurso decorativo que no demuestre algo.

**Key Characteristics:**
- Fondo oscuro cálido con una sola familia de acento (naranja → rojo).
- Píxel cuadrado como unidad gráfica: logo, separadores, viñetas, retratos.
- Retícula de 12 columnas con alineaciones muy marcadas.
- Mono solo para datos y medidas reales.
- Plano: sin radios, sin sombras, hairlines de 1px.

## Colors

Negro brasa y blancos rotos cálidos, encendidos por un único acento naranja-rojo con dos variantes de la misma familia.

### Primary
- **Brasa Viva** (`--accent`, #ff4b1f): CTA principal, píxel de inicio del logotipo, viñetas cuadradas, números de paso, banda del hero, foco, selección y cursor. Es el único color que llama a la acción.
- **Rojo Rescoldo** (`--accent-deep`, #c8281a): estado hover del botón (con texto `--text`) y tinta de los retratos tramados.
- **Naranja Ceniza** (`--accent-soft`, #ff9a5c): hover de enlaces, cargos de las personas, resultados de proyectos, etiqueta "Recibes" y mensajes de error del formulario.

### Neutral
- **Negro Brasa** (`--bg`, #120d0b): fondo de página, cabecera, pie, ficha de medición y campos de formulario.
- **Carbón** (`--surface`, #1c1512): secciones elevadas por tono (Proceso, Contacto), fondo de retratos y color de las bandas tramadas de borde.
- **Rejilla** (`--line`, #2e2420): líneas de la rejilla raster, separadores y bordes decorativos; nunca para bordes de controles.
- **Hairline Firme** (`--line-strong`, #73655c): bordes de campos (≥3:1 sobre fondo y superficie), línea superior de los pasos, subrayados discretos, valores de la ficha antes de cargar y barra de scroll.
- **Blanco Roto** (`--text`, #f3ece4): texto principal y titulares.
- **Gris Arcilla** (`--text-2`, #a89a8f): texto secundario, navegación en reposo, segunda línea del titular, etiquetas y pie (AA sobre `--bg` y `--surface`).

### Named Rules

**The One Ember Rule.** El acento es una sola familia (naranja → rojo). No se introduce ningún otro tono cromático: ni azul de enlace, ni verde de éxito, ni amarillo de aviso. Los estados se expresan con las tres variantes de la misma brasa.

**The Two Lines Rule.** `--line` es decoración (rejilla, separadores); `--line-strong` es estructura legible (bordes de campos, línea de pasos). Un control interactivo nunca se delimita con `--line`.

## Typography

**Display Font:** Funnel Display (fallback Helvetica Neue, Arial), peso 500, interlineado apretado y tracking negativo; aporta la voz editorial grande.
**Body Font:** Geist (fallback system-ui), texto corrido tranquilo a 1.6.
**Label/Mono Font:** Geist Mono (fallback ui-monospace, SFMono-Regular, Menlo), con cifras tabulares, solo para datos y medidas: valores de la ficha, números de paso, emails, metadatos de proyecto y año del pie.

Escala fluida por pasos (`--step--1` a `--step-4`), de móvil a escritorio. Todos los h1–h3 usan display a 500, line-height 1.05, tracking -0.03em y `text-wrap: balance`; los párrafos usan `text-wrap: pretty`.

### Hierarchy
- **Display** (500, `--step-4`, 1, -0.035em): solo el titular del hero, una frase por línea. En ≥1200px se fija a `min(4.6vw, 5.25rem)` con cada línea sin cortes, dentro de 10 columnas; la segunda línea va en `--text-2`.
- **Headline Large** (500, clamp 2.5–4.75rem, 1.05): el titular de cierre de Contacto.
- **Headline** (500, `--step-3`, 1.05): títulos de sección y la declaración del equipo (máx. 20ch, 1.08, con el énfasis en `--accent` sin cursiva).
- **Title** (500, `--step-2`): servicios, nombres de personas y proyectos, email grande de contacto, títulos de estados vacíos y de confirmación.
- **Title Small** (500, `--step-1`, 1.15): títulos de los pasos del proceso.
- **Lead** (400, `--step-1`, 1.45, máx. 34rem): frase de apoyo del hero.
- **Body** (400, `--step-0`, 1.6, medida 46–62ch): texto corrido.
- **Label** (400, 0.875–0.9375rem): navegación, etiquetas de campo (500), pistas, lista "Qué incluye", pie.
- **Data** (Geist Mono 400, `--step-1`, tabular): valores medidos de la ficha; `--step-2` en los números de paso; `--step--1` en metadatos y año.

### Named Rules

**The Measured Mono Rule.** Geist Mono aparece solo donde hay un dato, una medida, un número o una dirección de correo. Nunca como adorno, nunca para titulares ni etiquetas de sección.

## Layout

Contenedor `.wrap` de 1320px máximo con gutter lateral de 1rem (móvil), 2rem (≥768px) y 3rem (≥1200px). Retícula `.grid` de 4 columnas en móvil, 8 en tableta (≥768px) y 12 en escritorio (≥1024px), con separación de columna de `--space-2` y `--space-3` desde tableta.

Espaciado en múltiplos de 8 (`--space-1` a `--space-7`) más `--space-8` fluido (5–10rem) para el ritmo vertical entre secciones; `.section--tight` usa `--space-7` con una hairline superior. La cabecera es sticky (4rem / 4.5rem); en móvil los enlaces bajan a una segunda fila y `scroll-padding-top` lo compensa.

Composición recurrente "aside + contenido": título y texto breve en las columnas 1–4 (sticky en escritorio), contenido en las columnas 6–12. Otras composiciones observadas: hero con copia en 1–6 y ficha en 8–12 alineada abajo; pasos en 1/2/4 columnas; equipo en `5fr 1fr 5fr 1fr` con la segunda persona desfasada `--space-7` hacia abajo para romper la simetría; contacto con intro en 1–5 y formulario en 7–12.

Breakpoints: 768px, 1024px, 1200px. Se revisa a 375, 768 y 1440px.

### Named Rules

**The Raster Grid Rule.** La rejilla de fondo (`.raster-bg`, celdas de 24px en `--line`, 70% de opacidad, enmascarada con una elipse que se desvanece hacia los bordes) aparece en algunas secciones, no en todas: hoy en el hero y en Proceso.

## Elevation & Depth

Sistema plano. No hay ninguna `box-shadow` en el proyecto. La profundidad se construye por capas tonales: `--bg` como plano base y `--surface` como plano elevado, y la frontera entre ambos se traza con una banda de píxeles tramada (`PixelBand`, `cell` 4, `rows` 6, color `--surface`) en lugar de un corte recto. La cabecera se separa del contenido con una hairline `--line`, no con sombra.

**Shadow Vocabulary:** ninguna.

### Named Rules

**The Dithered Edge Rule.** Cuando un fondo cambia a otro, la transición se trama en píxeles cuadrados con la matriz de Bayer 4×4; nunca con degradado suave ni sombra.

## Shapes

Esquinas rectas en todo (`border-radius: 0` explícito en botones y campos). Bordes de 1px: `--line` para separadores y contenedores informativos (ficha, estado vacío), `--line-strong` para campos, pasos y la caja de confirmación. El píxel cuadrado es la forma recurrente: punto de 8px en la ficha, viñetas de 6px en "Qué incluye", marca de 9px sobre la línea de cada paso, primer píxel acento del logo. Los SVG de píxeles usan `shape-rendering: crispEdges`. Retratos en formato 4:5 recortados con `overflow: hidden`.

### Named Rules

**The Square Pixel Rule.** Toda marca gráfica pequeña es un cuadrado exacto en un color sólido. Nada de círculos, iconos de glifo ni esquinas redondeadas.

## Components

### Buttons
Rectángulo sólido de brasa, directo y sin adornos.
- **Primario** (`.button`): fondo `--accent`, texto `--bg`, Geist 500 a `--step-0`, padding 0.75rem 1.5rem, altura mínima 3rem, sin radio ni borde. Hover: fondo `--accent-deep` y texto `--text` (0.2s, `--ease-out`). Disabled: fondo `--line`, texto `--text-2`, cursor `progress`. Foco: contorno global de 2px `--accent` con offset 3px.
- **Pequeño** (`.button--small`): altura 2.5rem, padding 0.5rem 1rem, 0.9375rem. Solo en la cabecera ("Hablemos").
- Un único CTA primario por vista.

### Links
- **Enlace de texto** (`.text-link`, `.link-button`): `--accent`, subrayado de 1px con offset 0.25em; hover `--accent-soft`.
- **Email del hero**: Geist Mono 0.9375rem en `--text-2` con subrayado `--line-strong`; hover texto `--text` y subrayado `--accent`.
- **Email de contacto**: display a `--step-2`, subrayado `--accent` de 2px; hover `--accent-soft`.
- **Navegación**: `--text-2` a 0.9375rem sin subrayado; hover `--text`.

### Inputs
Campo plano sobre el negro base, con borde legible.
- Fondo `--bg`, texto `--text`, borde 1px `--line-strong`, sin radio, padding 0.75rem 0.875rem, altura mínima 3rem (textarea 8rem, redimensionable en vertical).
- Hover: borde `--text-2`. Foco: borde `--accent` más contorno de 2px `--accent` sin offset. Inválido (`:user-invalid`): borde `--accent-soft`.
- Etiqueta encima a 0.9375rem/500; "(opcional)" en 400 `--text-2`; pista a 0.875rem `--text-2`. Error de envío en `--accent-soft`. Confirmación en caja con borde `--line-strong` y padding `--space-4`.

### Navigation
Cabecera sticky en `--bg` con hairline inferior `--line`: logotipo de píxeles (1.125rem de alto) a la izquierda, enlaces a la derecha y botón pequeño. En móvil los enlaces pasan a una segunda fila completa.

### Ficha de medición (signature)
La prueba en vivo: un `figure` con borde 1px `--line`, fondo `--bg` y padding `--space-3`. Título a 0.875rem `--text-2` precedido de un punto cuadrado `--accent` de 8px; filas `dt`/`dd` separadas por hairlines, etiqueta a 0.9375rem `--text-2` y valor en Geist Mono `--step-1` tabular en `--text`. Mientras no hay dato real el valor es "—" en `--line-strong` y pasa a `--text` en 0.4s. Nota final tras una hairline. Solo muestra valores medidos de verdad.

### Banda de píxeles (signature)
`PixelBand`: SVG con un patrón de 4 celdas de ancho tramado con Bayer 4×4 que disuelve un color hacia el fondo, fila a fila. El píxel mide siempre lo mismo (por defecto 6px × 8 filas). Variantes: `band--hero` en `--accent` cerrando el hero; `band--edge` en `--surface` (4px × 6 filas) en cada frontera fondo/superficie; `band--footer` sobre el pie.

### Logotipo de píxeles
`PixelLogo`: "RASTER" en mapa de bits de 5×7 por letra con 1px de separación, un único `path` en `currentColor`; el píxel superior izquierdo de la R va en `--accent`.

### Retrato tramado
`DitherPortrait`: marcador de foto 40×50 píxeles, busto tramado con luz desde arriba a la izquierda en `--accent-deep` sobre `--surface`, con iniciales en mono. Se sustituye automáticamente por la foto real.

### Listas de contenido
- **Servicio**: título `--step-2`, texto a 62ch, lista "Qué incluye" con viñeta cuadrada de 6px `--accent`; separados por hairlines `--line`.
- **Paso**: línea superior `--line-strong` con marca cuadrada `--accent` de 9px en su inicio, número "01–04" en Geist Mono `--step-2` `--accent`, título, texto a 0.9375rem y "Recibes" en `--accent-soft` 500.
- **Persona**: retrato 4:5, nombre `--step-2`, cargo `--accent-soft`, bio a 46ch, stack tras hairline a 0.875rem `--text-2`.

## Do's and Don'ts

### Do:
- **Do** usar `--accent` (#ff4b1f) para un solo CTA primario por vista y para las marcas de píxel; los estados se resuelven con `--accent-deep` y `--accent-soft`.
- **Do** separar `--bg` y `--surface` con una `PixelBand` tramada (`cell` 4, `rows` 6, color `--surface`).
- **Do** dibujar logotipos, separadores, viñetas y placeholders como píxeles cuadrados SVG con `shape-rendering: crispEdges`.
- **Do** reservar Geist Mono con cifras tabulares para datos, medidas, números, emails y fechas.
- **Do** alinear todo a la retícula de 12 columnas y usar la composición aside (1–4) + contenido (6–12).
- **Do** bordear los controles con `--line-strong` (#73655c) para mantener ≥3:1.
- **Do** dejar todo estático bajo `prefers-reduced-motion: reduce`; las entradas usan `steps()` (revelado de píxel) o `fade-up` con `--ease-out`.

### Don't:
- **Don't** usar `border-radius` ni `box-shadow` en ningún componente.
- **Don't** introducir colores fuera de la familia brasa ni degradados de color suaves como relleno o fondo; la única transición de tono permitida es el tramado.
- **Don't** construir la landing de agencia: hero con degradado, filas de tres tarjetas con icono o bloques de testimonios.
- **Don't** usar iconos de glifo, círculos ni pictogramas; la marca pequeña es un cuadrado sólido.
- **Don't** usar `--line` como borde de un control interactivo.
- **Don't** mostrar en la ficha de medición valores inventados o estáticos.
- **Don't** poner etiquetas pequeñas sobre los titulares de sección (kickers o eyebrows); el título va solo.
