import { supabase } from "./supabase";
import { SITIO, waLink } from "../config";
import { importe, mxn, precioUnitario, totales } from "./precio";
import { ETAPAS } from "../data/plantas";

const etapa = (p) => ETAPAS.find((e) => e.id === p.etapa)?.label || p.etapa || "";

const esUuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

// Guarda el pedido en Supabase (si está configurado) y arma el mensaje de WhatsApp con folio.
export async function enviarPedido(datos, lineas, zona) {
  const t = totales(lineas, zona);
  let folio = null;
  let total = t.total;

  if (supabase && esUuid(zona.id)) {
    const { data, error } = await supabase.rpc("crear_pedido", {
      p_nombre: datos.nombre,
      p_telefono: datos.telefono,
      p_email: datos.email,
      p_zona: zona.id,
      p_direccion: datos.direccion,
      p_fecha: datos.fecha || null,
      p_notas: datos.notas,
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

  const fecha = datos.fecha
    ? new Date(datos.fecha + "T12:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })
    : null;

  const texto = [
    `¡Hola ${SITIO.nombre}! 🌿 Quiero hacer un pedido${folio ? ` (folio *${folio}*)` : ""}:`,
    "",
    ...lineas.map((l) =>
      precioUnitario(l.p, l.qty) === null
        ? `• ${l.qty} × ${l.p.nombre} (${etapa(l.p)}) — precio por confirmar`
        : `• ${l.qty} × ${l.p.nombre} (${etapa(l.p)}) — ${mxn(precioUnitario(l.p, l.qty))} c/u = *${mxn(importe(l.p, l.qty))}*`
    ),
    "",
    `Subtotal: ${mxn(t.subtotal)}`,
    t.ahorro > 0 ? `Ahorro por mayoreo: -${mxn(t.ahorro)}` : null,
    `Envío (${zona.nombre}): ${zona.envio ? mxn(zona.envio) : "gratis"}`,
    t.porDefinir ? `*Total: por confirmar* (${t.porDefinir} sin precio publicado)` : `*Total: ${mxn(total)}*`,
    "",
    `👤 ${datos.nombre}`,
    `📞 ${datos.telefono}`,
    `✉️ ${datos.email}`,
    datos.direccion ? `📍 ${datos.direccion}` : null,
    fecha ? `📅 Para el ${fecha}` : null,
    datos.notas ? `📝 ${datos.notas}` : null,
  ]
    .filter((x) => x !== null)
    .join("\n");

  return { folio, total, waUrl: waLink(texto) };
}
