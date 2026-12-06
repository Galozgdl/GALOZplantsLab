// Catálogo local. Se usa mientras no haya datos en Supabase (tabla "productos").
// PENDIENTE: precios y existencias reales. Los precios de aquí son de ejemplo.
// En lugar de foto, cada planta se muestra con sus colores (color / color2).

export const LINEAS = [
  { id: "aroides", label: "Aroides", subs: ["alocasia", "anthurium", "philodendron", "monstera"] },
  { id: "carnivoras", label: "Carnívoras", subs: ["nepenthes", "dionaea", "drosera", "sarracenia"] },
  { id: "tillandsias", label: "Tillandsias", subs: ["chicas", "grandes"] },
  { id: "mas", label: "Lab y más", subs: [] },
];

const p = (o) => ({ precio_mayoreo: o.precio, mayoreo_min: 0, img: null, ...o });

export const PLANTAS = [
  // Aroides
  p({ id: "alocasia-cuprea", linea: "aroides", sub: "alocasia", nombre: "Alocasia de hoja metálica", cientifico: "Alocasia cuprea", desc: "Hoja gruesa con brillo cobrizo y nervaduras marcadas.", precio: 650, precio_mayoreo: 560, mayoreo_min: 5, color: "#5B4636", color2: "#9C6B4E", forma: "hoja", etiqueta: "Rara", luz: "Indirecta brillante", riego: "Cuando seque la capa superior" }),
  p({ id: "alocasia-frydek", linea: "aroides", sub: "alocasia", nombre: "Alocasia Frydek", cientifico: "Alocasia micholitziana 'Frydek'", desc: "Hoja de terciopelo verde oscuro con venas blancas.", precio: 420, precio_mayoreo: 360, mayoreo_min: 5, color: "#1F3A24", color2: "#DCE5D0", forma: "hoja", luz: "Indirecta media", riego: "Sustrato apenas húmedo" }),
  p({ id: "alocasia-dragon-scale", linea: "aroides", sub: "alocasia", nombre: "Alocasia Dragon Scale", cientifico: "Alocasia baginda 'Dragon Scale'", desc: "Textura de escamas en verde plata.", precio: 480, precio_mayoreo: 410, mayoreo_min: 5, color: "#4F6B4A", color2: "#A9B9A0", forma: "hoja", luz: "Indirecta brillante", riego: "Cuando seque a 2 cm" }),
  p({ id: "anthurium-clarinervium", linea: "aroides", sub: "anthurium", nombre: "Anthurium corazón de terciopelo", cientifico: "Anthurium clarinervium", desc: "Hoja en forma de corazón, oscura y con venas claras. Nativa de Chiapas.", precio: 390, precio_mayoreo: 330, mayoreo_min: 5, color: "#22331F", color2: "#C9D3B8", forma: "corazon", etiqueta: "Mexicana", luz: "Indirecta media", riego: "Deja secar entre riegos" }),
  p({ id: "anthurium-warocqueanum", linea: "aroides", sub: "anthurium", nombre: "Anthurium Reina", cientifico: "Anthurium warocqueanum", desc: "Hojas largas y aterciopeladas que cuelgan. Para coleccionistas.", precio: 1800, precio_mayoreo: 1600, mayoreo_min: 3, color: "#1C2E1A", color2: "#7E9B6A", forma: "hoja-larga", etiqueta: "Coleccionista", luz: "Indirecta media", riego: "Humedad alta y constante" }),
  p({ id: "philodendron-pink-princess", linea: "aroides", sub: "philodendron", nombre: "Philodendron Pink Princess", cientifico: "Philodendron erubescens 'Pink Princess'", desc: "Hojas oscuras con manchas rosas. Cada hoja sale distinta.", precio: 720, precio_mayoreo: 620, mayoreo_min: 5, color: "#2E2A24", color2: "#D89AA0", forma: "corazon", etiqueta: "Variegada", luz: "Indirecta brillante", riego: "Cuando seque la capa superior" }),
  p({ id: "philodendron-gloriosum", linea: "aroides", sub: "philodendron", nombre: "Philodendron Gloriosum", cientifico: "Philodendron gloriosum", desc: "Rastrera de hoja de terciopelo con venas rosadas.", precio: 560, precio_mayoreo: 480, mayoreo_min: 5, color: "#2F4A2A", color2: "#E3D7C3", forma: "corazon", luz: "Indirecta media", riego: "Sustrato apenas húmedo" }),
  p({ id: "monstera-adansonii", linea: "aroides", sub: "monstera", nombre: "Monstera de agujeros", cientifico: "Monstera adansonii", desc: "Trepadora fácil con hojas perforadas. Ideal para empezar.", precio: 180, precio_mayoreo: 140, mayoreo_min: 10, color: "#3E6B3A", color2: "#A9C48C", forma: "monstera", etiqueta: "Fácil", luz: "Indirecta brillante", riego: "1 vez por semana" }),
  // Carnívoras
  p({ id: "nepenthes-ventrata", linea: "carnivoras", sub: "nepenthes", nombre: "Planta jarra", cientifico: "Nepenthes × ventrata", desc: "Jarras colgantes rojas y verdes que atrapan insectos.", precio: 350, precio_mayoreo: 290, mayoreo_min: 5, color: "#7A2E1E", color2: "#B7A35C", forma: "jarra", etiqueta: "Favorita", luz: "Brillante", riego: "Agua destilada, siempre húmeda" }),
  p({ id: "dionaea-muscipula", linea: "carnivoras", sub: "dionaea", nombre: "Venus atrapamoscas", cientifico: "Dionaea muscipula", desc: "Trampas que se cierran al tacto. Necesita sol directo.", precio: 220, precio_mayoreo: 180, mayoreo_min: 10, color: "#8A3326", color2: "#9DB86A", forma: "trampa", luz: "Sol directo", riego: "Agua destilada por bandeja" }),
  p({ id: "drosera-capensis", linea: "carnivoras", sub: "drosera", nombre: "Rocío del sol", cientifico: "Drosera capensis", desc: "Hojas con gotas pegajosas que brillan con la luz.", precio: 160, precio_mayoreo: 130, mayoreo_min: 10, color: "#9C3D2A", color2: "#E6C56E", forma: "drosera", luz: "Brillante", riego: "Agua destilada, siempre húmeda" }),
  p({ id: "sarracenia-purpurea", linea: "carnivoras", sub: "sarracenia", nombre: "Sarracenia púrpura", cientifico: "Sarracenia purpurea", desc: "Trompetas con venas moradas. Resiste exterior.", precio: 280, precio_mayoreo: 230, mayoreo_min: 5, color: "#5E2B3C", color2: "#8E9C5B", forma: "jarra", luz: "Sol directo", riego: "Agua destilada por bandeja" }),
  // Tillandsias
  p({ id: "tillandsia-ionantha", linea: "tillandsias", sub: "chicas", nombre: "Tillandsia ionantha", cientifico: "Tillandsia ionantha", desc: "Pequeña planta de aire que se pone roja al florecer.", precio: 70, precio_mayoreo: 50, mayoreo_min: 12, color: "#8FA38A", color2: "#C8553D", forma: "tillandsia", etiqueta: "Sin tierra", luz: "Brillante", riego: "Rociar 2–3 veces por semana" }),
  p({ id: "tillandsia-caput-medusae", linea: "tillandsias", sub: "chicas", nombre: "Cabeza de medusa", cientifico: "Tillandsia caput-medusae", desc: "Hojas que se retuercen como tentáculos. Nativa de México.", precio: 110, precio_mayoreo: 85, mayoreo_min: 12, color: "#7C8C78", color2: "#B7C1A7", forma: "tillandsia", etiqueta: "Mexicana", luz: "Brillante", riego: "Remojar 20 min a la semana" }),
  p({ id: "tillandsia-xerographica", linea: "tillandsias", sub: "grandes", nombre: "Tillandsia xerographica", cientifico: "Tillandsia xerographica", desc: "Roseta plateada y escultural. La reina de las tillandsias.", precio: 420, precio_mayoreo: 360, mayoreo_min: 5, color: "#A8AE9C", color2: "#DCD9C8", forma: "tillandsia", luz: "Sol filtrado", riego: "Rociar 1–2 veces por semana" }),
  // Lab y más
  p({ id: "kit-propagacion", linea: "mas", nombre: "Kit de propagación en vidrio", desc: "Matraz, esqueje enraizado y guía para verlo crecer en agua.", precio: 290, color: "#B3B794", color2: "#F3EEE7", forma: "matraz", etiqueta: "Lab", luz: "Indirecta", riego: "Cambia el agua cada semana" }),
  p({ id: "sustrato-aroides", linea: "mas", nombre: "Sustrato para aroides · 5 L", desc: "Mezcla aireada de corteza, perlita, fibra y carbón.", precio: 160, precio_mayoreo: 130, mayoreo_min: 10, color: "#4D321A", color2: "#B69C74", forma: "bolsa" }),
  p({ id: "sustrato-carnivoras", linea: "mas", nombre: "Mezcla para carnívoras · 3 L", desc: "Turba y perlita sin fertilizante. Lista para usar.", precio: 140, precio_mayoreo: 110, mayoreo_min: 10, color: "#3A2A1D", color2: "#C9C2B0", forma: "bolsa" }),
  p({ id: "maceta-barro", linea: "mas", nombre: "Maceta de barro de Tonalá", desc: "Barro natural hecho a mano. Respira y evita encharcamientos.", precio: 120, precio_mayoreo: 95, mayoreo_min: 12, color: "#A0522D", color2: "#D9A07F", forma: "maceta" }),
];
