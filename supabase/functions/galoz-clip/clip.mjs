const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function centavos(monto) {
  const str = typeof monto === "number" || typeof monto === "string" ? String(monto) : "";
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(str)) throw Error("importe_invalido");
  const [entero, fraccion = ""] = str.split(".");
  return Number(entero) * 100 + Number(fraccion.padEnd(2, "0"));
}

// El backend inyecta el transporte; el navegador nunca recibe credenciales.
export function clipCheckout({ consulta, checkoutHost }) {
  return {
    async crear(cotizacion) {
      if (!uuid.test(cotizacion.id) || !Number.isSafeInteger(cotizacion.total_centavos)
        || cotizacion.total_centavos < 100 || cotizacion.total_centavos > 999999999) throw Error("cotizacion_invalida");
      const respuesta = await consulta("POST", "/v2/checkout", {
        currency: "MXN", amount: cotizacion.total_centavos / 100,
        purchase_description: `Cotización GALOZ ${cotizacion.id}`,
      });
      const url = new URL(respuesta.payment_request_url);
      if (!uuid.test(respuesta.payment_request_id) || respuesta.status !== "CHECKOUT_CREATED"
        || url.protocol !== "https:" || url.host !== checkoutHost || url.username || url.password
        || url.pathname !== `/${respuesta.payment_request_id}`) throw Error("enlace_no_verificado");
      return { id: respuesta.payment_request_id, url: url.href };
    },
    async verificar(id, total) {
      if (!uuid.test(id)) throw Error("referencia_invalida");
      const r = await consulta("GET", `/v2/checkout/${id}`);
      if (r.payment_request_id !== id || r.currency !== "MXN" || centavos(r.amount) !== total) throw Error("pago_no_coincide");
      return r.status === "CHECKOUT_COMPLETED" ? { id, total, moneda: "MXN" } : null;
    },
  };
}

export async function generarEnlace({ transicion, proveedor, id, operador }) {
  const c = await transicion({ p_id: id, p_evento: "crear", p_operador: operador });
  try {
    const enlace = await proveedor.crear(c);
    return await transicion({ p_id: id, p_evento: "enlace", p_clip_id: enlace.id, p_clip_url: enlace.url });
  } catch (error) {
    // No volver a crear un enlace automáticamente: Clip puede haberlo creado.
    await transicion({ p_id: id, p_evento: "revision" }).catch(() => {});
    throw error;
  }
}

export function transporteSandbox({ key, secret, enviar = fetch }) {
  if (!/^test_[A-Za-z0-9_-]+$/.test(key ?? "") || !/^[\x21-\x7e]+$/.test(secret ?? "")) {
    throw Error("credenciales_sandbox_requeridas");
  }
  const authorization = "Basic " + btoa(`${key}:${secret}`);
  return async (metodo, ruta, datos) => {
    if (!(metodo === "POST" && ruta === "/v2/checkout") &&
        !(metodo === "GET" && ruta.startsWith("/v2/checkout/") && uuid.test(ruta.slice(13)))) {
      throw Error("ruta_clip_no_permitida");
    }
    const r = await enviar("https://api.payclip.com" + ruta, {
      method: metodo, redirect: "error", signal: AbortSignal.timeout(12000),
      headers: { authorization, "Content-Type": "application/json", Accept: "application/json" },
      body: datos ? JSON.stringify(datos) : undefined,
    });
    if (!r.ok) throw Error("respuesta_clip_no_verificada");
    return r.json();
  };
}
