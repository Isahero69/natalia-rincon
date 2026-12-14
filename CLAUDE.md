# CLAUDE.md — Portafolio de Laura Natalia Rincón Sarmiento

> Este archivo es la especificación del proyecto. Claude Code debe leerlo completo antes de escribir código y respetarlo en cada cambio.
> Las secciones marcadas con `[COMPLETAR]` las llena la persona dueña del proyecto. Si un dato sigue en `[COMPLETAR]`, usa un texto de ejemplo verosímil y márcalo con un comentario `<!-- TODO: dato real -->` en el HTML.

---

## 1. Objetivo

Construir el portafolio web de **Laura Natalia Rincón Sarmiento**, diseñadora gráfica profesional, para postularse a cargos de diseño. Debe:

- Sentirse actual (tendencias 2025–2026), **nihilista** y **limpio**: mucho espacio negativo, tipografía protagonista, cero decoración innecesaria.
- Tener **animaciones** cuidadas y con intención (no efectos por efectos).
- Publicarse gratis en **GitHub Pages** sin pasos de compilación obligatorios.
- Mostrar proyectos, experiencia profesional, foto y contacto.

## 2. Stack técnico (obligatorio)

- **HTML + CSS + JavaScript puro** (sin frameworks, sin build). Todo debe funcionar abriendo `index.html` y en GitHub Pages tal cual.
- Librerías por CDN (versión fijada, con `defer`):
  - **GSAP** + **ScrollTrigger** para animaciones.
  - **Lenis** para scroll suave.
- Tipografías por Google Fonts o autohospedadas en `/assets/fonts/`. Sugerencia: una grotesca neutra y pesada para titulares (p. ej. *Inter Tight*, *Space Grotesk* o *Archivo*) y una monoespaciada para etiquetas y metadatos (p. ej. *JetBrains Mono* o *IBM Plex Mono*).
- Sin dependencias de npm. Si en algún momento se necesita build, consultarlo primero.
- Rutas **relativas** siempre (`./assets/...`), porque el sitio puede vivir en `usuario.github.io/repositorio/`.

### Estructura de carpetas

```
/
├── index.html
├── proyecto.html            # plantilla de detalle de proyecto (lee ?id= desde la URL)
├── 404.html
├── css/
│   ├── reset.css
│   ├── tokens.css           # variables de color, tipografía, espaciado
│   └── main.css
├── js/
│   ├── main.js              # inicialización Lenis + GSAP
│   ├── animations.js
│   ├── cursor.js
│   └── data.js              # proyectos y experiencia como objetos JS (fácil de editar)
├── assets/
│   ├── img/
│   │   ├── laura.jpg        # foto de perfil
│   │   └── proyectos/       # imágenes de proyectos (.webp preferido)
│   ├── cv/
│   │   └── CV_Laura_Rincon.pdf
│   └── favicon.svg
├── .nojekyll
├── README.md
└── CLAUDE.md
```

## 3. Paleta de color (solo estos cuatro)

| Rol | RGB | HEX | Variable CSS |
|---|---|---|---|
| Fondo principal | 10, 10, 10 | `#0A0A0A` | `--c-black` |
| Texto principal | 255, 255, 255 | `#FFFFFF` | `--c-white` |
| Acento (único) | 206, 148, 247 | `#CE94F7` | `--c-accent` |
| Texto secundario / líneas | 176, 176, 176 | `#B0B0B0` | `--c-gray` |

Reglas:
- Modo oscuro por defecto: fondo `#0A0A0A`, texto `#FFFFFF`.
- El lila `#CE94F7` es escaso: máximo un elemento de acento por pantalla (un subrayado, el cursor, un punto, el hover de un enlace, la selección de texto).
- `#B0B0B0` para metadatos, años, etiquetas, bordes de 1px.
- Una sección puede invertirse (fondo blanco, texto negro) como golpe visual, por ejemplo la de contacto.
- No usar degradados ni sombras. Se permiten transparencias de estos mismos colores.
- Verificar contraste AA en textos.

## 4. Dirección de arte: "nihilismo limpio"

- **Tipografía gigante** como elemento gráfico: el nombre y los titulares ocupan el ancho de la pantalla (`clamp()` hasta ~18vw).
- **Retícula visible o sugerida**: líneas finas de 1px en `#B0B0B0` al 20 % de opacidad; columnas de 12.
- **Textos secos, en minúscula o MAYÚSCULA, sin adornos.** Tono frío y directo. Ejemplos de microcopy: "nada es permanente. el diseño tampoco.", "índice", "trabajo seleccionado (06)", "fin.".
- Numeración tipo índice: `01 / 06`, `(2024)`, `→`.
- Mucho vacío. Nada centrado por inercia; composición asimétrica.
- Imágenes de proyectos en rectángulos sin bordes redondeados (`border-radius: 0`).
- Opcional: ruido/grano muy sutil sobre el fondo (canvas o SVG `feTurbulence`, opacidad ≤ 0.05).

## 5. Animaciones

Todas con GSAP. Duraciones entre 0.6 s y 1.2 s, easing `power4.out` o `expo.out`.

1. **Preloader**: contador 000 → 100 en mono, luego el telón negro se recoge hacia arriba.
2. **Hero**: el nombre aparece letra por letra o línea por línea con máscara (`overflow: hidden` + `yPercent: 100 → 0`).
3. **Scroll suave** con Lenis conectado a ScrollTrigger.
4. **Reveal de textos** al entrar en pantalla (líneas que suben desde una máscara).
5. **Imágenes**: reveal con `clip-path` + ligero parallax interno.
6. **Lista de proyectos** tipo índice: al pasar el cursor por cada fila, aparece una imagen flotante que sigue al cursor.
7. **Cursor personalizado**: un punto lila que crece sobre enlaces (desactivar en pantallas táctiles).
8. **Marquee** infinito con disciplinas: "identidad visual — editorial — dirección de arte — tipografía — …".
9. **Botones magnéticos** en los enlaces de contacto.
10. Transición simple entre `index.html` y `proyecto.html` (fundido o telón).

Obligatorio: respetar `prefers-reduced-motion` (desactivar preloader, parallax y cursor; dejar fundidos simples).

## 6. Secciones de `index.html`

1. **Navegación** fija y mínima: `laura rincón` a la izquierda; `trabajo · sobre mí · experiencia · contacto` a la derecha; hora local de Bogotá en mono (opcional).
2. **Hero**: nombre completo en tipografía gigante, rol "diseñadora gráfica", frase corta, ubicación y año.
3. **Trabajo seleccionado**: índice de 4–8 proyectos (número, nombre, categoría, año). Clic → `proyecto.html?id=slug`.
4. **Sobre mí**: foto (`assets/img/laura.jpg`) en blanco y negro que pasa a color al hover, texto breve, disciplinas y herramientas.
5. **Experiencia profesional**: línea de tiempo o tabla limpia (año · cargo · empresa · descripción corta).
6. **Marquee** de disciplinas.
7. **Contacto**: correo grande clicable, redes, botón para descargar CV. Sección invertida (fondo blanco).
8. **Footer**: "© 2026 — fin." y botón "volver arriba".

## 7. Página `proyecto.html`

Lee el `id` de la URL y pinta los datos desde `js/data.js`: título, año, cliente, rol, descripción, galería de imágenes a ancho completo, y enlace al siguiente proyecto.

## 8. Calidad

- **Responsive**, pensado primero para móvil; probar en 375 px, 768 px, 1440 px.
- HTML semántico, `alt` en todas las imágenes, foco visible, navegación por teclado.
- Imágenes en `.webp`, con `loading="lazy"` y `width`/`height` definidos.
- Meta etiquetas SEO y Open Graph (título, descripción, imagen de vista previa).
- Lighthouse objetivo: 90+ en rendimiento, accesibilidad y buenas prácticas.
- Sin errores en la consola.

## 9. Despliegue en GitHub Pages

1. Crear `.nojekyll` vacío en la raíz.
2. `README.md` con instrucciones de despliegue en español.
3. Pasos que Claude Code debe explicar o ejecutar (preguntando antes de hacer `push`):
   ```bash
   git init
   git add .
   git commit -m "Portafolio inicial"
   git branch -M main
   git remote add origin https://github.com/[USUARIO]/[REPOSITORIO].git
   git push -u origin main
   ```
4. En GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.
5. La URL queda en `https://[USUARIO].github.io/[REPOSITORIO]/`. Si el repositorio se llama `[USUARIO].github.io`, la URL será la raíz.

## 10. Contenido — DATOS A COMPLETAR

### 10.1 Datos personales
- Nombre: **Laura Natalia Rincón Sarmiento**
- Cargo: **Diseñadora gráfica**
- Ciudad / país: `[COMPLETAR — p. ej. Bogotá, Colombia]`
- Correo: `[COMPLETAR]`
- Teléfono / WhatsApp (opcional): `[COMPLETAR]`
- Behance: `[COMPLETAR]`
- Instagram: `[COMPLETAR]`
- LinkedIn: `[COMPLETAR]`
- Frase o bio corta (2–3 líneas): `[COMPLETAR]`

### 10.2 Foto
- Copiar la foto a `assets/img/laura.jpg` (recomendado: vertical, mínimo 1200 px de alto).
- Ruta de la foto en tu computador: `[COMPLETAR]`

### 10.3 Experiencia profesional
Repetir el bloque por cada empleo, del más reciente al más antiguo.

```
- Cargo: [COMPLETAR]
  Empresa: [COMPLETAR]
  Fechas: [COMPLETAR — p. ej. 2023 – actual]
  Logros / funciones (2–3 viñetas): [COMPLETAR]
```

### 10.4 Educación
```
- Título: [COMPLETAR]
  Institución: [COMPLETAR]
  Año: [COMPLETAR]
```

### 10.5 Herramientas y habilidades
`[COMPLETAR — p. ej. Illustrator, Photoshop, InDesign, Figma, After Effects, Blender…]`

### 10.6 Proyectos
Repetir por cada proyecto (4 a 8). Poner las imágenes en `assets/img/proyectos/[slug]/`.

```
- slug: [COMPLETAR — p. ej. identidad-cafe-origen]
  Título: [COMPLETAR]
  Cliente: [COMPLETAR]
  Año: [COMPLETAR]
  Categoría: [COMPLETAR — identidad, editorial, packaging, ilustración…]
  Descripción (3–5 líneas): [COMPLETAR]
  Imágenes: [COMPLETAR — nombres de archivo]
```

### 10.7 URLs de referencia (inspiración)
Claude Code debe revisar estos sitios (si tiene acceso web) y extraer ideas de composición, ritmo, tipografía y animación, **sin copiar** diseño, textos ni recursos de ninguno.

```
1. [COMPLETAR]
2. [COMPLETAR]
3. [COMPLETAR]
```

## 11. Reglas de trabajo para Claude Code

- Antes de programar, presentar un plan breve y esperar confirmación.
- Trabajar por fases: (1) estructura y tokens, (2) secciones estáticas, (3) animaciones, (4) responsive y accesibilidad, (5) despliegue.
- Al final de cada fase, indicar cómo verla en local (`python3 -m http.server 8000` y abrir `http://localhost:8000`).
- No inventar datos reales (empresas, fechas, clientes). Si faltan, usar texto de ejemplo marcado con `TODO`.
- No agregar colores fuera de la paleta.
- No hacer `git push` ni crear repositorios sin preguntar.
- Comentarios del código y README en español.
