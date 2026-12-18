export const mxn = (n) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n || 0);

// Un precio null o vacío significa "por definir".
export const tienePrecio = (p) => p.precio !== null && p.precio !== undefined && p.precio !== "" && !Number.isNaN(Number(p.precio));
export const esMayoreo = (p, qty) =>
  tienePrecio(p) && p.mayoreo_min > 0 && qty >= p.mayoreo_min && p.precio_mayoreo != null && Number(p.precio_mayoreo) < Number(p.precio);
export const precioUnitario = (p, qty) => (!tienePrecio(p) ? null : esMayoreo(p, qty) ? Number(p.precio_mayoreo) : Number(p.precio));
const aCentavos = (n) => Math.round((Number(n) || 0) * 100);
export const importe = (p, qty) => tienePrecio(p) ? (aCentavos(precioUnitario(p, qty)) * qty) / 100 : null;
export const textoPrecio = (n) => (n === null ? "Cotizar" : mxn(n));

export function totales(lineas, zona) {
  const conPrecio = lineas.filter((l) => tienePrecio(l.p));
  const porDefinir = lineas.length - conPrecio.length;
  const subtotal = conPrecio.reduce((s, l) => s + aCentavos(precioUnitario(l.p, l.qty)) * l.qty, 0);
  const sinDescuento = conPrecio.reduce((s, l) => s + aCentavos(l.p.precio) * l.qty, 0);
  const envio = zona ? aCentavos(zona.envio) : 0;
  const faltaMinimo = zona && !porDefinir ? Math.max(0, aCentavos(zona.minimo) - subtotal) : 0;
  return { subtotal: subtotal / 100, ahorro: (sinDescuento - subtotal) / 100, envio: envio / 100,
    total: (subtotal + envio) / 100, faltaMinimo: faltaMinimo / 100, porDefinir };
}
