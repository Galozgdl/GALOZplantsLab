import { test } from "node:test";
import assert from "node:assert/strict";
import { centavos, clipCheckout, generarEnlace } from "../supabase/functions/galoz-clip/clip.mjs";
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
