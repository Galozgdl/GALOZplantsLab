// Piloto de extremo a extremo con proveedor simulado; sin salida a Clip.
// No desplegar en el proyecto de producción. Sin la bandera exacta no atiende.
import { clipCheckout, generarEnlace } from "./clip.mjs";
const env = (key: string) => Deno.env.get(key);
const mensajes: Record<string, string> = {
  inventario_insuficiente: "No hay unidades disponibles para todas las partidas.",
  precio_pendiente: "Hay una planta o etapa sin precio confirmado.",
  ficha_retirada: "Una planta ya no está en el catálogo.",
  operador_no_autorizado: "Tu cuenta no tiene permiso para aprobar cobros.",
  importe_fuera_de_rango: "El importe está fuera del rango permitido.",
  partidas_invalidas: "Revisa las plantas, etapas y cantidades.",
  transicion_no_permitida: "La cotización ya cambió de estado. Consúltala antes de continuar.",
};
Deno.serve(async (req) => {
  if (env("GALOZ_CLIP_MODE") !== "simulacion" || !env("GALOZ_CLIP_ORIGIN") ||
      env("SUPABASE_URL") === env("GALOZ_CLIP_PRODUCTION_DB") ||
      !env("GALOZ_CLIP_PRODUCTION_DB")) return new Response(null, { status: 404 });
  const origin = env("GALOZ_CLIP_ORIGIN")!;
  const headers = {
    "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Cache-Control": "no-store",
    "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json",
  };
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.headers.get("origin") !== origin) return json({}, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return json({}, 405);
  const base = env("SUPABASE_URL"), key = env("SUPABASE_SERVICE_ROLE_KEY"), pub = env("SUPABASE_ANON_KEY");
  const auth = req.headers.get("authorization");
  if (!base || !key || !pub || !auth?.startsWith("Bearer ")) return json({}, 401);
  try {
    const user = await fetch(base + "/auth/v1/user", { headers: { apikey: pub, authorization: auth }, redirect: "error" });
    if (!user.ok) return json({}, 401);
    const { id: operador } = await user.json();
    if (!operador) return json({}, 401);
    const rpc = async (name: string, body: Record<string, unknown>) => {
      const response = await fetch(base + "/rest/v1/rpc/" + name, {
        method: "POST", redirect: "error", headers: { apikey: key, authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.message);
      return data;
    };
    const transicion = (args: Record<string, unknown>) => rpc("galoz_transicion_clip", args);
    const raw = await req.text();
    if (raw.length > 12000) return json({}, 413);
    const { action, id, items, entrega, envio } = JSON.parse(raw);
    if (action === "reservar") return json(await rpc("galoz_reservar_clip", { p_operador: operador, p_id: id, p_items: items, p_entrega: entrega, p_envio: envio }));
    const c = await transicion({ p_id: id, p_operador: operador, p_evento: "consultar" });
    if (action === "consultar") return json(c);
    if (action === "cancelar") return json(await transicion({ p_id: id, p_operador: operador, p_evento: "cancelar_sin_enlace" }));
    // Dominio reservado .invalid: la prueba no genera una liga cobrable.
    const fakeHost = "clip-simulacion.invalid";
    const proveedor = clipCheckout({ checkoutHost: fakeHost, consulta: async (metodo: string) =>
      metodo === "POST"
        ? { payment_request_id: id, payment_request_url: `https://${fakeHost}/${id}`, status: "CHECKOUT_CREATED" }
        : { payment_request_id: id, amount: c.total_centavos / 100, currency: "MXN", status: "CHECKOUT_COMPLETED" },
    });
    if (action === "enlace") return json(await generarEnlace({ transicion, proveedor, id, operador }));
    if (action === "simular_pago" && c.url === `https://${fakeHost}/${id}`) {
      const pago = await proveedor.verificar(id, c.total_centavos);
      if (pago) return json(await transicion({ p_id: id, p_evento: "cobro_verificado", p_clip_id: pago.id, p_centavos: pago.total, p_moneda: pago.moneda }));
    }
    return json({ mensaje: "Acción no disponible." }, 400);
  } catch (error) {
    const codigo = (error as Error).message;
    return json({ codigo: Object.hasOwn(mensajes, codigo) ? codigo : undefined, mensaje: mensajes[codigo] ?? "No se completó la operación. Consulta la cotización antes de repetir." }, 409);
  }
});
