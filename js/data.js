/* ==========================================================
   data.js — contenido editable del portafolio.
   Para cambiar textos, proyectos o experiencia, edita SOLO este archivo.

   Los campos marcados con  TODO  son datos de ejemplo:
   hay que reemplazarlos por información real antes de compartir el sitio.
   ========================================================== */

window.SITE = {
  name: "Natalia Rincón",
  fullName: "Laura Natalia Rincón Sarmiento",
  short: "Natalia Rincón",
  role: "técnico en diseño gráfico",
  city: "Medellín, Antioquia",
  timezone: "America/Bogota",         // hora de Colombia
  email: "laura.natalia.rincon@gmail.com",
  phone: "3052017227",                // WhatsApp (Colombia, +57)
  // TODO: copiar el PDF a assets/cv/ y poner aquí "./assets/cv/CV_Laura_Rincon.pdf".
  // Mientras esté vacío, el botón "descargar cv" no se muestra.
  cv: "",
  social: [
    // TODO: pegar los enlaces reales (url vacía = la red no se muestra)
    { label: "behance", url: "" },
    { label: "instagram", url: "" },
    { label: "linkedin", url: "https://www.linkedin.com/in/laura-natalia-rinc%C3%B3n-sarmiento-420444167" },
  ],
};

/* ----------------------------------------------------------
   PROGRAMAS — sección "programas ¡y para qué los uso!"
   code: letras del ícono · uses: lista que aparece al "aterrizar"
   ---------------------------------------------------------- */
window.PROGRAMS = [
  { code: "AI", name: "Illustrator", uses: ["Ilustraciones", "Logos", "Stickers", "Íconos", "Afiches", "Publicidad P.O.P.", "Infografías", "Presentaciones", "Documentos", "Publicaciones RR.SS."] },
  { code: "PS", name: "Photoshop", uses: ["Ilustraciones", "Arte conceptual", "Collages", "Edición de fotos"] },
  { code: "ID", name: "InDesign", uses: ["Libros", "Revistas", "Documentos"] },
  { code: "CA", name: "Canva", uses: ["Publicaciones para Instagram y Facebook", "Presentaciones", "Catálogos digitales"] },
  { code: "CC", name: "CapCut", uses: ["Edición de videos y reels", "Efectos y transiciones"] },
  { code: "PR", name: "Premiere Pro", uses: ["Edición de videos"] },
  { code: "WP", name: "WordPress", uses: ["Edición de contenido", "Personalización de páginas", "Organización visual"] },
  { code: "MA", name: "Meta Ads Manager", uses: ["Configuración de campañas", "Segmentación de públicos", "Creación de anuncios", "Pauta digital"] },
];

/* ----------------------------------------------------------
   PROYECTOS
   - slug: identificador en la URL (proyecto.html?id=slug)
   - glyph: texto grande de la portada generativa (si no hay imágenes)
   - formats: piezas que se muestran como marcos de formato real
       (size: "sm" opcional para reducir una pieza horizontal pequeña)
   - images: [] → cuando existan imágenes reales, agrégalas así:
       { src: "./assets/img/proyectos/slug/01.webp", alt: "…", w: 1080, h: 1350 }
     y reemplazan automáticamente a los marcos de ejemplo.
   ---------------------------------------------------------- */
window.PROJECTS = [
  {
    slug: "identidad-corporativa",
    title: "identidad corporativa",
    category: "branding",
    year: "2025",                       // TODO: año real
    client: "cliente por confirmar",    // TODO: cliente real
    role: "identidad visual, manual de marca",
    glyph: "Aa",
    summary: "una marca no es un logo. es un sistema que se sostiene sin explicaciones.",
    description:
      "diseño de logotipos y desarrollo de identidad visual completa: selección de paleta cromática y tipografías, aplicaciones de marca, papelería corporativa y un manual básico de identidad para que la marca se use igual en cualquier lugar.",
    scope: [
      "diseño de logotipos",
      "desarrollo de identidad visual",
      "paletas cromáticas y tipografías",
      "aplicaciones de marca",
      "papelería corporativa",
      "manual básico de identidad",
    ],
    formats: [
      { label: "logotipo — versión principal", w: 1920, h: 1080, unit: "px", mark: "logo" },
      { label: "tarjeta de presentación", w: 90, h: 55, unit: "mm", mark: "card", size: "sm" },
      { label: "paleta y tipografía", w: 1080, h: 1350, unit: "px", mark: "palette" },
      { label: "hoja membrete", w: 216, h: 279, unit: "mm", mark: "letter" },
    ],
    images: [],
  },
  {
    slug: "publicidad-pop",
    title: "publicidad p.o.p.",
    category: "punto de venta",
    year: "2025",                       // TODO
    client: "cliente por confirmar",    // TODO
    role: "material publicitario, exhibición",
    glyph: "P.O.P",
    summary: "el último metro antes de la compra. ahí se decide todo.",
    description:
      "material publicitario para punto de venta: exhibidores, pendones, afiches, habladores y rompetráficos, además de piezas para campañas comerciales pensadas para leerse en segundos y a varios metros de distancia.",
    scope: [
      "material publicitario",
      "exhibidores y material para puntos de venta",
      "pendones, afiches y habladores",
      "rompetráficos y material promocional",
      "piezas para campañas comerciales",
    ],
    formats: [
      { label: "pendón", w: 80, h: 200, unit: "cm", mark: "banner" },
      { label: "afiche", w: 50, h: 70, unit: "cm", mark: "poster" },
      { label: "hablador", w: 10, h: 15, unit: "cm", mark: "tag" },
      { label: "rompetráfico", w: 30, h: 30, unit: "cm", mark: "burst" },
    ],
    images: [],
  },
  {
    slug: "redes-sociales",
    title: "redes sociales",
    category: "contenido digital",
    year: "2025",                       // TODO
    client: "cliente por confirmar",    // TODO
    role: "diseño de contenido, parrillas",
    glyph: "@",
    summary: "tres segundos de atención. cada píxel trabaja.",
    description:
      "diseño y gestión visual de redes sociales: publicaciones, historias y reels, planeación de contenido, parrillas y adaptación de cada pieza a los distintos formatos de cada plataforma sin perder coherencia de marca.",
    scope: [
      "diseño de publicaciones",
      "historias y reels",
      "planeación de contenido",
      "adaptación a diferentes formatos",
      "parrillas de contenido",
      "gestión visual de redes",
    ],
    formats: [
      { label: "publicación — feed", w: 1080, h: 1350, unit: "px", mark: "post" },
      { label: "historia / reel", w: 1080, h: 1920, unit: "px", mark: "story" },
      { label: "publicación cuadrada", w: 1080, h: 1080, unit: "px", mark: "square" },
      { label: "parrilla de contenido", w: 1080, h: 1080, unit: "px", mark: "grid" },
    ],
    images: [],
  },
  {
    slug: "meta-ads",
    title: "meta ads",
    category: "publicidad digital",
    year: "2025",                       // TODO
    client: "cliente por confirmar",    // TODO
    role: "anuncios, segmentación, pauta",
    glyph: "ads",
    summary: "el anuncio correcto, a la persona correcta. lo demás es ruido.",
    description:
      "creación de anuncios y configuración de campañas en facebook e instagram ads: segmentación de públicos, piezas adaptadas a cada ubicación y conocimientos de promoción y pauta digital para que el diseño también rinda en números.",
    scope: [
      "configuración de campañas",
      "segmentación de públicos",
      "creación de anuncios",
      "promoción y pauta digital",
    ],
    formats: [
      { label: "anuncio — feed", w: 1080, h: 1080, unit: "px", mark: "ad" },
      { label: "anuncio — enlace", w: 1200, h: 628, unit: "px", mark: "link" },
      { label: "anuncio — historia", w: 1080, h: 1920, unit: "px", mark: "story" },
    ],
    images: [],
  },
  {
    slug: "diseno-web",
    title: "diseño web",
    category: "wordpress",
    year: "2025",                       // TODO
    client: "cliente por confirmar",    // TODO
    role: "edición, personalización, contenido",
    glyph: "www",
    summary: "una web también es una pieza gráfica. solo que se puede tocar.",
    description:
      "diseño y administración de sitios en wordpress: edición y actualización de contenido, personalización de páginas y organización visual de la información para que navegar sea simple.",
    scope: [
      "wordpress",
      "edición y actualización de contenido",
      "personalización de páginas",
      "organización visual de contenidos",
    ],
    formats: [
      { label: "página de inicio — escritorio", w: 1440, h: 900, unit: "px", mark: "desktop" },
      { label: "página de inicio — móvil", w: 390, h: 844, unit: "px", mark: "mobile" },
      { label: "sección de contenido", w: 1440, h: 900, unit: "px", mark: "content" },
    ],
    images: [],
  },
];

/* ----------------------------------------------------------
   EXPERIENCIA PROFESIONAL
   Áreas tomadas del documento "Experiencia Profesional.docx".
   TODO: si se quieren mostrar empleos concretos, agregar
   { period: "2023 — actual", role: "…", company: "…" } a cada área.
   ---------------------------------------------------------- */
window.EXPERIENCE = [
  {
    area: "identidad corporativa y branding",
    items: ["logotipos", "identidad visual", "paletas y tipografías", "aplicaciones de marca", "papelería", "manual de identidad"],
  },
  {
    area: "publicidad p.o.p.",
    items: ["material publicitario", "exhibidores", "pendones, afiches y habladores", "rompetráficos", "campañas comerciales"],
  },
  {
    area: "diseño y gestión de redes sociales",
    items: ["publicaciones", "historias y reels", "planeación de contenido", "adaptación de formatos", "parrillas de contenido"],
  },
  {
    area: "publicidad digital — meta ads",
    items: ["facebook ads", "configuración de campañas", "segmentación de públicos", "creación de anuncios", "pauta digital"],
  },
  {
    area: "diseño y administración web",
    items: ["wordpress", "edición de contenido", "personalización de páginas", "organización visual"],
  },
];

