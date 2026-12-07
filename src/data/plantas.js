// Catálogo local. Se usa mientras no haya datos en Supabase (tabla "productos").
// Cada planta se vende en 3 etapas y cada etapa es un producto aparte con su propio precio.
// PENDIENTE: precios por etapa (null = "Precio por definir").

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

const PLANTAS_BASE = [
  {
    slug: "monstera-burle-marx-flame",
    nombre: "Monstera Burle Marx Flame",
    cientifico: "Monstera sp. 'Burle Marx Flame'",
    color: "#2F4A2A",
    color2: "#A9C48C",
    forma: "monstera",
    fotos: { "in-vitro": ["monstera-burle-marx-flame-in-vitro-1", "monstera-burle-marx-flame-in-vitro-2", "monstera-burle-marx-flame-in-vitro-3"] },
  },
  {
    slug: "alocasia-simpo-albo",
    nombre: "Alocasia Simpo Albo",
    cientifico: "Alocasia 'Simpo' albo variegata",
    color: "#4F6B4A",
    color2: "#EEF0E4",
    forma: "hoja",
    etiqueta: "Variegada",
    fotos: {
      "in-vitro": ["alocasia-simpo-albo-in-vitro-1", "alocasia-simpo-albo-in-vitro-2", "alocasia-simpo-albo-in-vitro-3", "alocasia-simpo-albo-in-vitro-4"],
    },
  },
  {
    slug: "monstera-deliciosa-vietciosa",
    nombre: "Monstera deliciosa Vietciosa",
    cientifico: "Monstera deliciosa 'Vietciosa'",
    color: "#3E6B3A",
    color2: "#C9D7B0",
    forma: "monstera",
    fotos: {
      "in-vitro": ["monstera-vietciosa-in-vitro-1", "monstera-vietciosa-in-vitro-2", "monstera-vietciosa-in-vitro-3", "monstera-vietciosa-in-vitro-4"],
    },
  },
  {
    slug: "monstera-deliciosa-white-monster",
    nombre: "Monstera deliciosa White Monster",
    cientifico: "Monstera deliciosa 'White Monster'",
    color: "#55704C",
    color2: "#F3EEE7",
    forma: "monstera",
    etiqueta: "Variegada",
    fotos: { "in-vitro": ["monstera-white-monster-in-vitro-1"] },
  },
];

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
    color: b.color,
    color2: b.color2,
    forma: b.forma,
    etiqueta: b.etiqueta,
    fotos: (b.fotos[e.id] || []).map((f) => `/img/plantas/${f}.webp`),
    orden: i * 10 + j,
  }))
);
