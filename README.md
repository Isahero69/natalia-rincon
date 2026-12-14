# Portafolio — Natalia Rincón

Portafolio web de **Natalia Rincón** (Laura Natalia Rincón Sarmiento), técnico en diseño gráfico.
Fondo blanco, tipografía gigante, ondas de fondo animadas, un único acento lila y una sección de
programas donde Natalia "salta" de ícono en ícono mostrando para qué usa cada uno.

**Sitio publicado:** https://isahero69.github.io/portafolio-laura-rincon/

- HTML + CSS + JavaScript puro, **sin compilación**.
- Animaciones con [GSAP](https://gsap.com) + ScrollTrigger y scroll suave con [Lenis](https://lenis.darkroom.engineering) (por CDN, versiones fijadas).
- Paleta cerrada: `#0A0A0A` · `#FFFFFF` · `#CE94F7` · `#B0B0B0`.
- Respeta `prefers-reduced-motion` (sin preloader, parallax ni cursor; solo fundidos).

## Ver en local

Desde la carpeta del proyecto:

```bash
python -m http.server 8000
# o, con Node:
npx serve .
```

Abrir `http://localhost:8000`.

## Editar el contenido

Todo el contenido está en **`js/data.js`**:

| Qué | Dónde |
|---|---|
| Correo, ciudad, redes, WhatsApp, CV | `window.SITE` |
| Programas y sus usos | `window.PROGRAMS` |
| Proyectos | `window.PROJECTS` |
| Experiencia profesional | `window.EXPERIENCE` |

Los valores marcados con `TODO` son datos de ejemplo y deben reemplazarse por los reales.

### Agregar imágenes reales a un proyecto

1. Copiar las imágenes (ideal `.webp`, ~2000 px de lado mayor) en `assets/img/proyectos/<slug>/`.
2. En `js/data.js`, dentro del proyecto, llenar `images`:

```js
images: [
  { src: "./assets/img/proyectos/redes-sociales/01.webp", alt: "Publicación para feed", w: 1080, h: 1350 },
  { src: "./assets/img/proyectos/redes-sociales/02.webp", alt: "Historia", w: 1080, h: 1920 },
],
```

La primera imagen se usa como portada; mientras `images` esté vacío se muestran portadas tipográficas y marcos con los formatos reales de cada pieza.

### CV descargable

Copiar el PDF a `assets/cv/CV_Laura_Rincon.pdf` y en `js/data.js` poner `cv: "./assets/cv/CV_Laura_Rincon.pdf"`. Con `cv: ""` el botón no aparece.

## Estructura

```
index.html        inicio (hero, trabajo, sobre mí, experiencia, contacto)
proyecto.html     detalle de proyecto (lee ?id=slug)
404.html          página de error
css/              reset, tokens (variables) y estilos
js/data.js        contenido editable
js/render.js      construye el HTML desde data.js
js/animations.js  animaciones GSAP (preloader, textos, retrato, programas…)
js/waves.js       ondas animadas del fondo (canvas)
js/cursor.js      cursor personalizado
js/main.js        inicialización (Lenis, transiciones, menú, reloj)
assets/           retrato (natalia.webp), avatar, imagen para redes (og.jpg), favicon, cv
```

## Publicar cambios (GitHub Pages)

El sitio se publica desde la rama `main`, carpeta raíz (`Settings → Pages → Deploy from a branch → main / (root)`).
Para publicar cambios:

```bash
git add .
git commit -m "Actualizar contenido"
git push
```

GitHub Pages se actualiza en 1–2 minutos. El archivo `.nojekyll` evita que Jekyll procese el sitio.
