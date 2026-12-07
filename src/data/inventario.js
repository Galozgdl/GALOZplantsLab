import { PLANTAS_BASE } from "./plantas.js";

// Estados del inventario
export const ESTADOS = [
  { id: "en-proceso", label: "En proceso" },
  { id: "disponible", label: "Disponible" },
  { id: "agotado", label: "Agotado" },
];

// Inventario inicial (mientras no haya base de datos): todas las plantas en proceso, in vitro.
export const INVENTARIO_INICIAL = PLANTAS_BASE.map((p, i) => ({
  id: `local-${i}`,
  planta: p.slug,
  nombre: p.nombre,
  etapa: "in-vitro",
  estado: "en-proceso",
  cantidad: 0,
}));

// Texto para la tarjeta del catálogo según el inventario de esa planta y etapa
export function textoInventario(filas) {
  if (!filas?.length) return null;
  const disponibles = filas.filter((f) => f.estado === "disponible").reduce((s, f) => s + (Number(f.cantidad) || 0), 0);
  if (disponibles > 0) return { tono: "ok", texto: `${disponibles} disponible${disponibles === 1 ? "" : "s"}` };
  if (filas.some((f) => f.estado === "en-proceso")) return { tono: "proceso", texto: "En proceso" };
  return { tono: "agotado", texto: "Agotado" };
}
