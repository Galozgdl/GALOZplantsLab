import { test } from "node:test";
import assert from "node:assert/strict";
import { centavos, clipCheckout, generarEnlace, transporteSandbox } from "../supabase/functions/galoz-clip/clip.mjs";
const id = "12345678-1234-4234-9234-123456789012", host = "dev-pago.payclip.com";
test("Convierte centavos exactos, rechaza moneda ambigua y redondeo de origen", () => {
  assert.equal(centavos("351.05"), 35105);
  assert.throws(() => centavos("1.005"));
  assert.throws(() => centavos(null));
});
test("Genera el enlace solo por el importe de la reserva y valida su origen", async () => {
  const respuesta = { status: "CHECKOUT_CREATED", payment_request_id: id, payment_request_url: `https://${host}/${id}` };
  const proveedor = clipCheckout({ checkoutHost: host, consulta: async (verbo, ruta, datos) => {
    assert.equal(verbo, "POST"); assert.equal(ruta, "/v2/checkout");
    assert.equal(datos.amount, 351.05); assert.equal(datos.currency, "MXN");
    return respuesta;
  } });
  const c = { id, total_centavos: 35105 };
  assert.equal((await proveedor.crear(c)).id, id);
  respuesta.payment_request_url = `https://${host}.invalid/${id}`;
  await assert.rejects(proveedor.crear(c), /enlace_no_verificado/);
});
test("Requiere referencia, moneda, centavos y estado liquidados desde la consulta", async () => {
  const r = { payment_request_id: id, currency: "MXN", amount: "351.05", status: "CHECKOUT_PENDING" };
  const p = clipCheckout({ checkoutHost: host, consulta: async (verbo, ruta) => {
    assert.equal(verbo,"GET"); assert.equal(ruta,`/v2/checkout/${id}`); return r;
  } });
  assert.equal(await p.verificar(id,35105), null);
  r.status = "CHECKOUT_COMPLETED";
  assert.deepEqual(await p.verificar(id,35105), { id, total: 35105, moneda:"MXN" });
  await assert.rejects(p.verificar(id,35106), /pago_no_coincide/);
  r.currency = "USD";
  await assert.rejects(p.verificar(id,35105), /pago_no_coincide/);
});
test("No abre enlaces sin reserva y el fallo ambiguo conserva la reserva", async () => {
  let llamadas = 0;
  const proveedor = { crear: async () => { llamadas++; throw Error("red"); } };
  await assert.rejects(generarEnlace({ id, operador:id, proveedor,
    transicion: async () => { throw Error("inventario"); } }), /inventario/);
  assert.equal(llamadas, 0);
  const eventos = [];
  await assert.rejects(generarEnlace({ id, operador:id, proveedor, transicion: async ({ p_evento }) => {
    eventos.push(p_evento); return { id, total_centavos: 35105 };
  } }), /red/);
  assert.deepEqual(eventos, ["crear", "revision"]);
  assert.equal(llamadas, 1);
});

test("Sandbox rechaza claves live, limita rutas y no sigue redirecciones", async () => {
  let llamadas = 0;
  assert.throws(() => transporteSandbox({ key: "live_key", secret:"secreto-ficticio" }), /sandbox_requeridas/);
  const consulta = transporteSandbox({ key:"test_abc", secret:"ficticio", enviar: async (url, opciones) => {
    llamadas++; assert.equal(url, "https://api.payclip.com/v2/checkout/" + id);
    assert.equal(opciones.redirect, "error"); assert.equal(opciones.method, "GET");
    return { ok: true, json: async () => ({}) };
  } });
  await assert.rejects(consulta("GET", "/v2/checkout/otra-ruta"), /ruta_clip_no_permitida/);
  await consulta("GET", "/v2/checkout/" + id);
  assert.equal(llamadas,1);
});

test("No revela un enlace cuando Clip devuelve su vigencia larga predeterminada", async () => {
  const hora = Date.parse("2026-12-20T19:00:00Z");
  const c = { id, total_centavos: 35105 };
  const p = clipCheckout({ checkoutHost: host, reloj: () => hora, verificarVigencia:true, consulta: async (metodo, ruta, body) => {
    if (metodo === "POST") {
      assert.equal(body.expires_at, "2026-12-20T19:20:00.000Z");
      assert.deepEqual(body.payment_method_types, ["credit", "debit"]);
      return { payment_request_id:id, payment_request_url:`https://${host}/${id}`, status:"CHECKOUT_CREATED" };
    }
    return { payment_request_id:id, currency:"MXN", amount:351.05, status:"CHECKOUT_CREATED", expires_at:"2026-12-23T19:00:00.000Z" };
  }});
  const estados = [];
  await assert.rejects(generarEnlace({ id, operador:id, proveedor:p, transicion: async (args) => {
    estados.push(args); return c;
  }}), /vigencia_clip_no_confirmada/);
  assert.equal(estados.length,2); assert.equal(estados[1].p_evento,"revision"); assert.equal(estados[1].p_clip_id,id);
});

test("Bloquea vigencia que cruza medianoche CDMX y pago sin recibo", async () => {
  const p = clipCheckout({ checkoutHost:host, verificarVigencia:true, reloj:() => Date.parse("2026-12-21T05:45:00Z"),
    consulta: async (metodo) => {
      assert.equal(metodo,"GET");
      return { status:"CHECKOUT_COMPLETED", currency:"MXN", amount:351.05, payment_request_id:id };
    } });
  await assert.rejects(p.crear({ id, total_centavos:35105 }), /fuera_de_horario/);
  await assert.rejects(p.verificar(id,35105), /recibo_clip_no_confirmado/);
});
