export const camposPrecios = "planta,etapa,precio_centavos";
export const tablaPrecios = "precios_catalogo";
export const clavePrecio = (planta, etapa) => JSON.stringify([planta, etapa]);

// Acepta pesos mexicanos con hasta dos decimales. Vacío = cotizar.
export function leerCentavos(entrada) {
  const s = entrada.trim();
  if (!s) return null;
  if (!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(s)) throw new Error("Escribe un precio entre $0.01 y $9,999,999.99, o deja el campo vacío.");
  const [pesos, decimales = ""] = s.split(/[.,]/);
  const centavos = Number(pesos) * 100 + Number(decimales.padEnd(2, "0"));
  if (centavos < 1) throw new Error("El precio debe ser mayor que cero. Déjalo vacío para cotizar.");
  return centavos;
}

export const indexarPrecios = (filas) =>
  new Map(filas.map((f) => [clavePrecio(f.planta, f.etapa), f.precio_centavos]));

export function aplicarPrecios(productos, precios, listo) {
  return productos.map((p) => {
    const clave = clavePrecio(p.planta, p.etapa);
    if (!listo) return { ...p, precio: null, precio_mayoreo: null, precioGestionado: true };
    if (!precios.has(clave)) return p;
    const centavos = precios.get(clave);
    // Un importe administrado no hereda descuentos de una tarifa anterior.
    return { ...p, precio: centavos === null ? null : centavos / 100, precio_mayoreo: null, precioGestionado: true };
  });
}
