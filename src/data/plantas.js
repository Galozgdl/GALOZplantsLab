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
    desc: "Planta desarrollada en maceta, con varias hojas y su color ya definido.",
  },
];

export const PLANTAS_BASE = [
  {
    slug: "monstera-deliciosa-white-monster",
    nombre: "Monstera deliciosa White Monster",
    cientifico: "Monstera deliciosa 'White Monster'",
    etiqueta: "Variegada",
    fondo: "#DCE3D3",
    ilustracion: { hoja: "deliciosa", verde: "#2F5A2E", vena: "#86A97A", varieg: "blanca", crema: "#F4F1E6", semilla: 11 },
    fotos: { "in-vitro": 1, "terminada": 3 }, // número de fotos reales por etapa
  },
  {
    slug: "monstera-deliciosa-vietciosa",
    nombre: "Monstera deliciosa Vietciosa",
    cientifico: "Monstera deliciosa 'Vietciosa'",
    etiqueta: "Variegada",
    fondo: "#D7E2CB",
    ilustracion: { hoja: "deliciosa", verde: "#3B6B34", vena: "#9DBE86", varieg: "marmol", crema: "#D9E6B8", semilla: 23 },
    fotos: { "in-vitro": 4, "terminada": 2 }, // número de fotos reales por etapa
  },
  {
    slug: "monstera-burle-marx-flame",
    nombre: "Monstera Burle Marx Flame",
    cientifico: "Monstera 'Burle Marx Flame'",
    fondo: "#E2E4D0",
    ilustracion: { hoja: "flama", verde: "#2E5D2B", vena: "#7FA26B", varieg: null, semilla: 5 },
    fotos: { "in-vitro": 3 }, // número de fotos reales por etapa
  },
  {
    slug: "monstera-devil-monster",
    nombre: "Monstera Devil Monster",
    cientifico: "Monstera 'Devil Monster'",
    fondo: "#D9DFCF",
    ilustracion: { hoja: "deliciosa", verde: "#22421F", vena: "#5E8350", varieg: null, semilla: 101 },
    fotos: { "in-vitro": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "monstera-bulbasaur",
    nombre: "Monstera Bulbasaur",
    cientifico: "Monstera 'Bulbasaur'",
    etiqueta: "Variegada",
    fondo: "#E1E8CF",
    ilustracion: { hoja: "ovalada", verde: "#4C8A33", vena: "#A9CB8A", varieg: "marmol", crema: "#E8EDB0", semilla: 107 },
    fotos: { "aclimatada": 2 }, // número de fotos reales por etapa
  },
  {
    slug: "monstera-lechleriana",
    nombre: "Monstera lechleriana variegada",
    cientifico: "Monstera lechleriana",
    etiqueta: "Variegada",
    fondo: "#E3E6D6",
    ilustracion: { hoja: "lanceolada", verde: "#3C6E33", vena: "#94B884", varieg: "blanca", crema: "#F1EFD9", semilla: 109 },
    fotos: { "terminada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-simpo-albo",
    nombre: "Alocasia Simpo Albo",
    cientifico: "Alocasia 'Simpo' albo variegata",
    etiqueta: "Variegada",
    fondo: "#E6E8DC",
    ilustracion: { hoja: "sagitada", verde: "#4E7A3C", vena: "#D7E4C2", varieg: "blanca", crema: "#F5F3E8", semilla: 31 },
    fotos: { "in-vitro": 4 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-dragon-scale-albo",
    nombre: "Alocasia Dragon Scale Albo",
    cientifico: "Alocasia baginda 'Dragon Scale' albo variegata",
    etiqueta: "Variegada",
    fondo: "#DDE3DA",
    ilustracion: { hoja: "escamas", verde: "#5D7A63", vena: "#253A2B", varieg: "blanca", crema: "#EEF0E8", semilla: 43 },
    fotos: { "in-vitro": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-dragon-scale",
    nombre: "Alocasia Dragon Scale",
    cientifico: "Alocasia baginda 'Dragon Scale'",
    fondo: "#D8E0D4",
    ilustracion: { hoja: "escamas", verde: "#5B7C62", vena: "#1F3326", varieg: null, semilla: 113 },
    fotos: { "aclimatada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-odora-batik",
    nombre: "Alocasia Odora Batik",
    cientifico: "Alocasia odora 'Batik'",
    etiqueta: "Variegada",
    fondo: "#E6E9D2",
    ilustracion: { hoja: "sagitada", verde: "#5F9A3E", vena: "#DDE8B8", varieg: "marmol", crema: "#EEF0C8", semilla: 127 },
    fotos: { "aclimatada": 3 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-polly-pink-mint",
    nombre: "Alocasia Polly Pink Mint",
    cientifico: "Alocasia amazonica 'Polly' Pink Mint",
    etiqueta: "Rosa",
    fondo: "#F0E0DF",
    ilustracion: { hoja: "sagitada", verde: "#3F6B3A", vena: "#E8F0DA", varieg: "rosa-menta", crema: "#EBA7A9", semilla: 131 },
    fotos: { "aclimatada": 7 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-venom",
    nombre: "Alocasia Venom",
    cientifico: "Alocasia 'Venom'",
    etiqueta: "Oscura",
    fondo: "#DCDDD6",
    ilustracion: { hoja: "escamas", verde: "#23261F", vena: "#AEB6A6", varieg: null, semilla: 137 },
    fotos: { "aclimatada": 4 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-black-velvet-pink",
    nombre: "Alocasia Black Velvet Pink",
    cientifico: "Alocasia reginula 'Black Velvet' pink variegata",
    etiqueta: "Rosa",
    fondo: "#EEDCDD",
    ilustracion: { hoja: "corazon", verde: "#2C3029", vena: "#C9D2C2", varieg: "galaxia", crema: "#E7A2B2", semilla: 139 },
    fotos: { "in-vitro": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-balloon-heart-pink",
    nombre: "Alocasia Balloon Heart Pink",
    cientifico: "Alocasia 'Balloon Heart' pink variegata",
    etiqueta: "Rosa",
    fondo: "#F1E2DD",
    ilustracion: { hoja: "corazon", verde: "#3E5A33", vena: "#A9C08F", varieg: "galaxia", crema: "#D98C8C", semilla: 149 },
    fotos: { "in-vitro": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-ninja-white-lava",
    nombre: "Alocasia Ninja White Lava variegada",
    cientifico: "Alocasia 'Ninja' White Lava variegata",
    etiqueta: "Variegada",
    fondo: "#E4E7DA",
    ilustracion: { hoja: "corazon", verde: "#4F7A3E", vena: "#C8D9B2", varieg: "marmol", crema: "#F2F2E2", semilla: 151 },
    fotos: { "in-vitro": 3 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-black-satin-stardust",
    nombre: "Alocasia Black Satin Stardust",
    cientifico: "Alocasia 'Black Satin' Stardust",
    etiqueta: "Oscura",
    fondo: "#DADDD3",
    ilustracion: { hoja: "escamas", verde: "#2D3A2A", vena: "#18221A", varieg: "galaxia", crema: "#C6D39A", semilla: 157 },
    fotos: { "in-vitro": 2 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-teletubbies",
    nombre: "Alocasia Teletubbies",
    cientifico: "Alocasia 'Teletubbies'",
    fondo: "#DFE8D2",
    ilustracion: { hoja: "escamas", verde: "#4F8A3A", vena: "#9CC47E", varieg: null, semilla: 83 },
    fotos: { "aclimatada": 3 }, // número de fotos reales por etapa
  },
  {
    slug: "alocasia-variegada",
    nombre: "Alocasia variegada",
    cientifico: "Alocasia variegata",
    etiqueta: "Variegada",
    fondo: "#E5E8DA",
    ilustracion: { hoja: "sagitada", verde: "#3F7A3A", vena: "#CFE0B5", varieg: "blanca", crema: "#F3EFD2", semilla: 163 },
    fotos: { "terminada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "philodendron-pink-princess-galaxy",
    nombre: "Philodendron Pink Princess Galaxy",
    cientifico: "Philodendron erubescens 'Pink Princess Galaxy'",
    etiqueta: "Rosa",
    fondo: "#EFDCDA",
    ilustracion: { hoja: "corazon", verde: "#2B2A22", vena: "#4A4638", varieg: "galaxia", crema: "#E89AAE", semilla: 59 },
    fotos: { "in-vitro": 2, "aclimatada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "philodendron-ring-of-fire",
    nombre: "Philodendron Ring of Fire",
    cientifico: "Philodendron 'Ring of Fire'",
    etiqueta: "Multicolor",
    fondo: "#F0E2CF",
    ilustracion: { hoja: "fuego", verde: "#3F6A2F", vena: "#A7C080", varieg: "fuego", crema: "#E9B25B", semilla: 67 },
    fotos: { "in-vitro": 4 }, // número de fotos reales por etapa
  },
  {
    slug: "musa-nono-pink",
    nombre: "Plátano Musa Nono Pink",
    cientifico: "Musa 'Nono' pink variegata",
    etiqueta: "Variegada",
    fondo: "#F1E3DE",
    ilustracion: { hoja: "platano", verde: "#4F7F43", vena: "#B9CF9F", varieg: "rayas-rosa", crema: "#F2C6CE", semilla: 71 },
    fotos: { "in-vitro": 9 }, // número de fotos reales por etapa
  },
  {
    slug: "zamioculcas-zz-variegata",
    nombre: "ZZ variegata",
    cientifico: "Zamioculcas zamiifolia variegata",
    etiqueta: "Variegada",
    fondo: "#E7E8D6",
    ilustracion: { hoja: "lanceolada", forma: "zz", verde: "#3E6B2E", vena: "#7FA36A", varieg: "blanca", crema: "#EFE6B8", semilla: 167 },
    fotos: { "terminada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "hoya-australis-lisa",
    nombre: "Hoya australis Lisa",
    cientifico: "Hoya australis 'Lisa'",
    etiqueta: "Variegada",
    fondo: "#E2E7D8",
    ilustracion: { hoja: "ovalada", verde: "#2F5A35", vena: "#6E9070", varieg: "blanca", crema: "#EFEAB4", semilla: 173 },
    fotos: { "terminada": 1 }, // número de fotos reales por etapa
  },
  {
    slug: "ficus-pandurata-variegata",
    nombre: "Ficus pandurata variegada",
    cientifico: "Ficus lyrata variegata",
    etiqueta: "Variegada",
    fondo: "#EAE6D4",
    ilustracion: { hoja: "violin", forma: "ficus", verde: "#466F33", vena: "#E7E2B8", varieg: "blanca", crema: "#EFE3B5", semilla: 179 },
    fotos: { "terminada": 1 }, // número de fotos reales por etapa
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
    fotos: Array.from({ length: b.fotos[e.id] || 0 }, (_, k) => `/img/plantas/${b.slug}-${e.id}-${k + 1}.webp`),
    orden: i * 10 + j,
  }))
);
