// Catálogo local. Se usa mientras no haya datos en Supabase (tabla "productos").
// Cada planta se vende en 3 etapas y cada etapa es un producto aparte con su propio precio.
// PENDIENTE: precios por etapa (null = "Precio por definir").
//
// "ilustracion" describe cómo se dibuja la planta en código (src/components/Ilustracion.jsx),
// igual que GARHEL dibuja sus paletas: tipo de hoja, colores y variegación.

export const ETAPAS = [
  {
    id: "in-vitro",
    label: "In vitro",
    corto: "In vitro",
    desc: "Recién salida del frasco del laboratorio, libre de plagas y enfermedades. Para quien sabe aclimatar.",
  },
  {
    id: "aclimatada",
    label: "Plántula aclimatada",
    corto: "Aclimatada",
    desc: "Ya pasó la aclimatación en sustrato dentro del laboratorio. Lista para crecer en casa.",
  },
  {
    id: "terminada",
    label: "Planta terminada",
    corto: "Terminada",
    desc: "Planta desarrollada en maceta, con varias hojas y su variegación ya visible.",
  },
];

const f = (base, n) => Array.from({ length: n }, (_, i) => `${base}-${i + 1}`);

export const PLANTAS_BASE = [
  {
    slug: "monstera-deliciosa-white-monster",
    nombre: "Monstera deliciosa White Monster",
    cientifico: "Monstera deliciosa 'White Monster'",
    etiqueta: "Variegada",
    fondo: "#DCE3D3",
    ilustracion: { hoja: "deliciosa", verde: "#2F5A2E", vena: "#86A97A", varieg: "blanca", crema: "#F4F1E6", semilla: 11 },
    fotos: { "in-vitro": f("monstera-white-monster-in-vitro", 1) },
  },
  {
    slug: "monstera-deliciosa-vietciosa",
    nombre: "Monstera deliciosa Vietciosa",
    cientifico: "Monstera deliciosa 'Vietciosa'",
    fondo: "#D7E2CB",
    ilustracion: { hoja: "deliciosa", verde: "#3B6B34", vena: "#9DBE86", varieg: "marmol", crema: "#D9E6B8", semilla: 23 },
    fotos: { "in-vitro": f("monstera-vietciosa-in-vitro", 4) },
  },
  {
    slug: "monstera-burle-marx-flame",
    nombre: "Monstera Burle Marx Flame",
    cientifico: "Monstera 'Burle Marx Flame'",
    fondo: "#E2E4D0",
    ilustracion: { hoja: "flama", verde: "#2E5D2B", vena: "#7FA26B", varieg: null, semilla: 5 },
    fotos: { "in-vitro": f("monstera-burle-marx-flame-in-vitro", 3) },
  },
  {
    slug: "alocasia-simpo-albo",
    nombre: "Alocasia Simpo Albo",
    cientifico: "Alocasia 'Simpo' albo variegata",
    etiqueta: "Variegada",
    fondo: "#E6E8DC",
    ilustracion: { hoja: "sagitada", verde: "#4E7A3C", vena: "#D7E4C2", varieg: "blanca", crema: "#F5F3E8", semilla: 31 },
    fotos: { "in-vitro": f("alocasia-simpo-albo-in-vitro", 4) },
  },
  {
    slug: "alocasia-dragon-scale-albo",
    nombre: "Alocasia Dragon Scale Albo",
    cientifico: "Alocasia baginda 'Dragon Scale' albo variegata",
    etiqueta: "Variegada",
    fondo: "#DDE3DA",
    ilustracion: { hoja: "escamas", verde: "#5D7A63", vena: "#253A2B", varieg: "blanca", crema: "#EEF0E8", semilla: 43 },
    fotos: { "in-vitro": f("alocasia-dragon-scale-albo-in-vitro", 1) },
  },
  {
    slug: "philodendron-pink-princess-galaxy",
    nombre: "Philodendron Pink Princess Galaxy",
    cientifico: "Philodendron erubescens 'Pink Princess Galaxy'",
    etiqueta: "Rosa",
    fondo: "#EFDCDA",
    ilustracion: { hoja: "corazon", verde: "#2B2A22", vena: "#4A4638", varieg: "galaxia", crema: "#E89AAE", semilla: 59 },
    fotos: {
      "in-vitro": f("philodendron-pink-princess-galaxy-in-vitro", 2),
      aclimatada: f("philodendron-pink-princess-galaxy-aclimatada", 1),
    },
  },
  {
    slug: "philodendron-ring-of-fire",
    nombre: "Philodendron Ring of Fire",
    cientifico: "Philodendron 'Ring of Fire'",
    etiqueta: "Multicolor",
    fondo: "#F0E2CF",
    ilustracion: { hoja: "fuego", verde: "#3F6A2F", vena: "#A7C080", varieg: "fuego", crema: "#E9B25B", semilla: 67 },
    fotos: { "in-vitro": f("philodendron-ring-of-fire-in-vitro", 4) },
  },
  {
    slug: "musa-nono-pink",
    nombre: "Plátano Musa Nono Pink",
    cientifico: "Musa 'Nono' pink variegata",
    etiqueta: "Variegada",
    fondo: "#F1E3DE",
    ilustracion: { hoja: "platano", verde: "#4F7F43", vena: "#B9CF9F", varieg: "rayas-rosa", crema: "#F2C6CE", semilla: 71 },
    fotos: { "in-vitro": f("musa-nono-pink-in-vitro", 4) },
  },
  {
    slug: "alocasia-teletubbies",
    nombre: "Alocasia Teletubbies",
    cientifico: "Alocasia 'Teletubbies'",
    fondo: "#DFE8D2",
    ilustracion: { hoja: "escamas", verde: "#4F8A3A", vena: "#9CC47E", varieg: null, semilla: 83 },
    fotos: { aclimatada: f("alocasia-teletubbies-aclimatada", 3) },
  },
];

// Planta principal de la portada.
export const PLANTA_PRINCIPAL = "monstera-deliciosa-white-monster";

export const PLANTAS = PLANTAS_BASE.flatMap((b, i) =>
  ETAPAS.map((e, j) => ({
    id: `${b.slug}-${e.id}`,
    planta: b.slug,
    etapa: e.id,
    nombre: b.nombre,
    cientifico: b.cientifico,
    desc: e.desc,
    precio: null,
    precio_mayoreo: null,
    mayoreo_min: 0,
    color: b.ilustracion.verde,
    color2: b.fondo,
    fondo: b.fondo,
    ilustracion: b.ilustracion,
    etiqueta: b.etiqueta,
    fotos: (b.fotos[e.id] || []).map((x) => `/img/plantas/${x}.webp`),
    orden: i * 10 + j,
  }))
);
