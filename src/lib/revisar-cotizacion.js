import { precioUnitario, totales } from "./precio.js";

// La firma no contiene datos de contacto: solo lo revisado en el carrito.
export function firmaCotizacion(lineas, zona) {
  return JSON.stringify([zona ? [zona.id, zona.nombre, zona.envio, zona.minimo] : null,
    lineas.map(({ p, qty }) => [String(p.id), p.nombre, p.etapa, qty, precioUnitario(p, qty)])
      .sort(([a], [b]) => a.localeCompare(b))]);
}

export function impedimentoCotizacion(lineas, zona) {
  if (!lineas.length) return "sin-plantas";
  if (!zona) return "sin-zona";
  if (totales(lineas, zona).faltaMinimo > 0) return "debajo-del-minimo";
  return null;
}

export function revisarCotizacion(lineas, zona, firmaRevisada) {
  return impedimentoCotizacion(lineas, zona) ??
    (firmaCotizacion(lineas, zona) === firmaRevisada ? null : "cambio");
}
