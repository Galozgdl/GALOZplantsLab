export const camposPublicos = "planta,etapa,estado,cantidad";
export const camposAdmin = "id,nombre," + camposPublicos;

export function cambiosInventario({ etapa, estado, cantidad }) {
  const numero = Number(cantidad);
  return {
    etapa,
    estado,
    cantidad: Number.isFinite(numero) ? Math.min(2147483647, Math.max(0, Math.trunc(numero))) : 0,
  };
}
