export const mxn = (n) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n || 0);

export const esMayoreo = (p, qty) => p.mayoreo_min > 0 && qty >= p.mayoreo_min && p.precio_mayoreo < p.precio;
export const precioUnitario = (p, qty) => (esMayoreo(p, qty) ? p.precio_mayoreo : p.precio);
export const importe = (p, qty) => precioUnitario(p, qty) * qty;

export function totales(lineas, zona) {
  const subtotal = lineas.reduce((s, l) => s + importe(l.p, l.qty), 0);
  const sinDescuento = lineas.reduce((s, l) => s + l.p.precio * l.qty, 0);
  const envio = zona ? Number(zona.envio) || 0 : 0;
  const faltaMinimo = zona ? Math.max(0, (Number(zona.minimo) || 0) - subtotal) : 0;
  return { subtotal, ahorro: sinDescuento - subtotal, envio, total: subtotal + envio, faltaMinimo };
}
