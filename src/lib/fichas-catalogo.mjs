export const tablaFichas = "fichas_catalogo";
export const tablaFotos = "fotos_catalogo";
export const bucketFotos = "galoz-fotos-catalogo";
export const camposFichas = "planta,nombre,cientifico,etiqueta,nueva,revision,archivada";
export const camposFotos = "planta,etapa,ruta,origen,oculta";
export const duracionFoto = 900;

export function slugPlanta(nombre) {
  return nombre.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 130).replace(/-$/, "");
}

export function plantasAdministrables(base, fichas) {
  const union = new Map(base.map((p) => [p.slug, p]));
  for (const f of fichas) {
    const p = union.get(f.planta);
    if (p || f.nueva) union.set(f.planta, { ...p, slug: f.planta, nombre: f.nombre,
      cientifico: f.cientifico, etiqueta: f.etiqueta, revision: f.revision, nueva: f.nueva, archivada: f.archivada === true });
  }
  return Array.from(union.values());
}

// null significa que aún no sabemos cuáles de las fotos incluidas están ocultas.
export function filasFotosCompletas({ data, error, count }) {
  return !error && Array.isArray(data) && count === data.length ? data : null;
}

export function fotosDeEtapa({ planta, etapa, fotos = [] }, filas) {
  if (filas === null) return [];
  const extras = filas.filter((f) => f.planta === planta && f.etapa === etapa);
  const ocultas = new Set(extras.filter((f) => f.origen === "base" && f.oculta).map((f) => f.ruta));
  return [...new Set([
    ...fotos.filter((ruta) => !ocultas.has(ruta)),
    ...extras.filter((f) => f.origen === "subida" && !f.oculta && f.url).map((f) => f.url),
  ])];
}

export function aplicarFichas(productos, fichas, fotos, etapas, modelo, base = []) {
  const porEtapa = new Map(base.map((p) => [JSON.stringify([p.planta,p.etapa]), p.fotos]));
  const cambios = new Map(fichas.map((f) => [f.planta, f]));
  const salida = productos.filter((p) => !cambios.get(p.planta)?.archivada).map((p) => {
    const c = cambios.get(p.planta);
    return { ...p, ...(c ? { nombre: c.nombre, cientifico: c.cientifico, etiqueta: c.etiqueta } : {}),
      fotos: fotosDeEtapa({ ...p, fotos:[...(p.fotos ?? []), ...(porEtapa.get(JSON.stringify([p.planta,p.etapa])) ?? [])] }, fotos) };
  });
  for (const f of fichas.filter((h) => h.nueva && !h.archivada)) {
    for (const e of etapas) {
      if (salida.some((p) => p.planta === f.planta && p.etapa === e.id)) continue;
      const p = { id: `catalogo-${f.planta}-${e.id}`, planta: f.planta, etapa: e.id,
        nombre: f.nombre, cientifico: f.cientifico, etiqueta: f.etiqueta, desc: e.desc,
        ilustracion: modelo.ilustracion, fondo: modelo.fondo, color: modelo.color, color2: modelo.color2,
        precio: null, precio_mayoreo: null, mayoreo_min: 0, precioGestionado: true };
      salida.push({ ...p, fotos: fotosDeEtapa(p, fotos) });
    }
  }
  return salida;
}

export const urlFoto = (src, base) => src?.startsWith("/img/") ? `${base}${src.slice(1)}` : src;

export async function firmarFotos(supabase, filas) {
  const rutas = filas.filter((f) => f.origen === "subida").map((f) => f.ruta);
  const urls = new Map();
  for (let i = 0; i < rutas.length; i += 50) {
    const { data, error } = await supabase.storage.from(bucketFotos).createSignedUrls(rutas.slice(i, i + 50), duracionFoto);
    if (error) throw error;
    for (const item of data ?? []) if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl);
  }
  return filas.map((f) => ({ ...f, url: f.origen === "base" ? f.ruta : urls.get(f.ruta) }));
}

export async function prepararFoto(archivo) {
  if (!archivo || !["image/jpeg", "image/png", "image/webp"].includes(archivo.type) || archivo.size > 8 * 1024 * 1024) {
    throw new Error("Elige una imagen JPG, PNG o WebP de hasta 8 MB.");
  }
  let imagen;
  try { imagen = await createImageBitmap(archivo); }
  catch { throw new Error("No se pudo abrir la imagen. Intenta con otra foto."); }
  try {
    const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    const blob = await new Promise((resolve) => lienzo.toBlob(resolve, "image/webp", 0.82));
    if (!blob || blob.type !== "image/webp" || blob.size > 2 * 1024 * 1024) throw new Error("No se pudo preparar la imagen. Intenta con una más pequeña.");
    return blob;
  } finally { imagen.close(); }
}
