export const mxn = (n) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n || 0);

// Un precio null o vacío significa "por definir".
export const tienePrecio = (p) => p.precio !== null && p.precio !== undefined && p.precio !== "" && !Number.isNaN(Number(p.precio));
export const esMayoreo = (p, qty) =>
  tienePrecio(p) && p.mayoreo_min > 0 && qty >= p.mayoreo_min && p.precio_mayoreo != null && Number(p.precio_mayoreo) < Number(p.precio);
export const precioUnitario = (p, qty) => (!tienePrecio(p) ? null : esMayoreo(p, qty) ? Number(p.precio_mayoreo) : Number(p.precio));
export const importe = (p, qty) => (tienePrecio(p) ? precioUnitario(p, qty) * qty : null);
export const textoPrecio = (n) => (n === null ? "Cotizar" : mxn(n));

export function totales(lineas, zona) {
  const conPrecio = lineas.filter((l) => tienePrecio(l.p));
  const porDefinir = lineas.length - conPrecio.length;
  const subtotal = conPrecio.reduce((s, l) => s + importe(l.p, l.qty), 0);
  const sinDescuento = conPrecio.reduce((s, l) => s + Number(l.p.precio) * l.qty, 0);
  const envio = zona ? Number(zona.envio) || 0 : 0;
  // Mientras haya precios por definir no se puede validar el mínimo de la zona.
  const faltaMinimo = zona && !porDefinir ? Math.max(0, (Number(zona.minimo) || 0) - subtotal) : 0;
  return { subtotal, ahorro: sinDescuento - subtotal, envio, total: subtotal + envio, faltaMinimo, porDefinir };
}
