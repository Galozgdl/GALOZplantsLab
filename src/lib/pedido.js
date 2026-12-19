import { supabase } from "./supabase";
import { SITIO, waLink } from "../config";
import { importe, mxn, precioUnitario, totales } from "./precio";
import { impedimentoCotizacion } from "./revisar-cotizacion.js";
import { ETAPAS } from "../data/plantas";

const etapa = (p) => ETAPAS.find((e) => e.id === p.etapa)?.label || p.etapa || "";

const esUuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

// Guarda el pedido en Supabase (si está configurado) y arma el mensaje de WhatsApp con folio.
export async function enviarPedido(datos, lineas, zona) {
  if (impedimentoCotizacion(lineas, zona)) throw new Error("Revisa tu cotización antes de continuar.");
  const t = totales(lineas, zona);
  let folio = null;
  let total = t.total;

  // El RPC legado recalcula en otra BD; no mezclar sus totales con tarifas del inventario.
  if (supabase && esUuid(zona.id) && !lineas.some(({ p }) => p.precioGestionado)) {
    const { data, error } = await supabase.rpc("crear_pedido", {
      p_nombre: datos.nombre,
      p_telefono: datos.telefono,
      p_email: datos.email,
      p_zona: zona.id,
      p_direccion: datos.direccion,
      p_fecha: datos.fecha || null,
      p_notas: `${datos.notas} · Pago: ${datos.pago}`,
      p_items: lineas.map((l) => ({ producto_id: l.p.id, cantidad: l.qty })),
    });
    if (error) {
      if (/inválid|requerido|vacío|válida|disponibles/i.test(error.message)) throw new Error(error.message);
      console.warn("[pedido] no se guardó en BD:", error.message);
    } else if (data) {
      folio = data.folio;
      total = Number(data.total);
    }
  }

  // Sin base de datos, el folio se arma con la fecha y 4 caracteres al azar
  if (!folio) {
    const d = new Date();
    const f = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    folio = `GZ-${f}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  const fecha = datos.fecha
    ? new Date(datos.fecha + "T12:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
    : null;

  const texto = [
    `¡Hola ${SITIO.nombre}! 🌿 Quiero ${t.porDefinir ? "cotizar" : "hacer un pedido"}${folio ? ` (folio *${folio}*)` : ""}:`,
    "",
    ...lineas.map((l) =>
      precioUnitario(l.p, l.qty) === null
        ? `• ${l.qty} × ${l.p.nombre} (${etapa(l.p)}) — a cotizar`
        : `• ${l.qty} × ${l.p.nombre} (${etapa(l.p)}) — ${mxn(precioUnitario(l.p, l.qty))} c/u = *${mxn(importe(l.p, l.qty))}*`
    ),
    "",
    t.porDefinir ? null : `Subtotal: ${mxn(t.subtotal)}`,
    t.ahorro > 0 ? `Ahorro por mayoreo: -${mxn(t.ahorro)}` : null,
    `Envío (${zona.nombre}): ${t.porDefinir ? "a cotizar" : zona.envio ? mxn(zona.envio) : "gratis"}`,
    t.porDefinir ? "*Total: a cotizar*" : `*Total: ${mxn(total)}*`,
    "",
    `👤 ${datos.nombre}`,
    `📞 ${datos.telefono}`,
    `✉️ ${datos.email}`,
    `📍 ${datos.direccion}`,
    `🏠 Referencias: ${datos.notas}`,
    `📅 Entrega: ${fecha}`,
    `💳 Pago: ${SITIO.pagos.find((p) => p.id === datos.pago)?.label || datos.pago}`,
  ]
    .filter((x) => x !== null)
    .join("\n");

  return { folio, total, waUrl: waLink(texto) };
}
