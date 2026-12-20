import { useRef, useState } from "react";
import { Boton } from "../components/ui";

const sandbox = import.meta.env.VITE_GALOZ_CLIP_PILOTO === "sandbox";
const nueva = () => ({ planta: "", etapa: "in-vitro", cantidad: "1" });
const moneda = (n) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(n / 100);
const campo = "block w-full rounded-lg border border-selva/20 bg-white p-2 text-sm";

export default function ClipPiloto({ supabase }) {
  const [partidas, setPartidas] = useState([nueva()]);
  const [cotizacion, setCotizacion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [entrega, setEntrega] = useState("recoleccion");
  const [envio, setEnvio] = useState("0");
  const control = useRef({ id: null, solicitud: null, ocupado: false });
  const [id, setId] = useState(null);
  const [recuperar, setRecuperar] = useState("");

  async function accion(action) {
    if (control.current.ocupado) return;
    if (action === "reservar" && !control.current.solicitud) {
      const valor = envio.trim();
      if (entrega !== "recoleccion" && !/^\d{1,6}(\.\d{1,2})?$/.test(valor)) {
        setMensaje("Indica el importe confirmado del envío.");
        return;
      }
      const [entero, fraccion = ""] = valor.split(".");
      const folio = crypto.randomUUID();
      control.current.id = folio;
      control.current.solicitud = {
        items: partidas.map((p) => ({ ...p, planta: p.planta.trim().toLowerCase(), cantidad: Number(p.cantidad) })),
        entrega,
        envio: entrega === "recoleccion" ? 0 : 100 * Number(entero) + Number(fraccion.padEnd(2, "0")),
      };
      setId(folio);
    }
    if (action === "consultar" && !control.current.id && /^[0-9a-f-]{36}$/i.test(recuperar.trim())) {
      control.current.id = recuperar.trim();
      setId(control.current.id);
    }
    if (!control.current.id || (action === "reservar" && !control.current.solicitud)) return;
    control.current.ocupado = true;
    setOcupado(true);
    setMensaje("");
    try {
      const { data, error } = await supabase.functions.invoke("galoz-clip", { body: {
        action, id: control.current.id, ...(action === "reservar" ? control.current.solicitud : {}),
      } });
      if (error) {
        let motivo;
        try {
          const info = await error.context?.json();
          motivo = info?.mensaje;
          if (action === "reservar" && ["inventario_insuficiente", "precio_pendiente", "ficha_retirada", "partidas_invalidas", "importe_fuera_de_rango"].includes(info?.codigo)) {
            control.current.id = null;
            control.current.solicitud = null;
            setId(null); // El servidor confirmó el rollback: ya se puede editar.
          }
        } catch { /* Respuesta no JSON. */ }
        throw Error(motivo || "No se pudo confirmar. Consulta el folio o reintenta la misma reserva.");
      }
      setCotizacion(data);
    } catch (e) {
      setMensaje(e.message);
    } finally {
      control.current.ocupado = false;
      setOcupado(false);
    }
  }

  function limpiar() {
    control.current = { id: null, solicitud: null, ocupado: false };
    setId(null);
    setRecuperar("");
    setCotizacion(null);
    setPartidas([nueva()]);
    setMensaje("");
    setEntrega("recoleccion");
    setEnvio("0");
  }
  function editar(i, prop, valor) {
    setPartidas((prev) => prev.map((p, j) => j === i ? { ...p, [prop]: valor } : p));
  }

  return <section className="my-10 rounded-2xl border border-selva/15 bg-papel-2 p-5" aria-labelledby="titulo-clip">
    <h2 id="titulo-clip" className="font-display text-3xl font-semibold text-selva">Cotizaciones con Clip</h2>
    <p className="text-sm text-musgo">Piloto: datos de prueba, sin cobros reales.</p>
    <form onSubmit={(e) => { e.preventDefault(); void accion("reservar"); }} className="mt-4 space-y-3">
      <fieldset disabled={Boolean(id) || ocupado} className="space-y-3">
        {partidas.map((p, i) => <div key={i} className="grid gap-2 sm:grid-cols-3">
          <label>Clave de la planta<input className={campo} value={p.planta} required pattern="[a-zA-Z0-9][-a-zA-Z0-9]{0,149}" onChange={(e) => editar(i, "planta", e.target.value)} /></label>
          <label>Etapa<select className={campo} value={p.etapa} onChange={(e) => editar(i, "etapa", e.target.value)}>
            <option value="in-vitro">In vitro</option><option value="aclimatada">Aclimatada</option><option value="terminada">Terminada</option>
          </select></label>
          <label>Unidades<input className={campo} type="number" min="1" max="1000" required value={p.cantidad} onChange={(e) => editar(i, "cantidad", e.target.value)} /></label>
        </div>)}
        <div className="flex flex-wrap gap-2">
          <Boton type="button" variante="borde" disabled={partidas.length >= 25} onClick={() => setPartidas((x) => [...x, nueva()])}>Agregar partida</Boton>
          {partidas.length > 1 && <Boton type="button" variante="borde" onClick={() => setPartidas((x) => x.slice(0, -1))}>Quitar última</Boton>}
        </div>
        <label>Entrega<select className={campo} value={entrega} onChange={(e) => setEntrega(e.target.value)}>
          <option value="recoleccion">Recolección confirmada</option><option value="entrega_confirmada">Entrega confirmada</option>
        </select></label>
        {entrega === "entrega_confirmada" && <label>Envío confirmado, en MXN<input className={campo} value={envio} inputMode="decimal" onChange={(e) => setEnvio(e.target.value)} /></label>}
      </fieldset>
      {!cotizacion && (!id || control.current.solicitud) && <Boton type="submit" disabled={ocupado}>{id ? "Reintentar la misma reserva" : "Confirmar y reservar inventario"}</Boton>}
    </form>
    {!id && <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void accion("consultar"); }}>
      <label className="grow">Folio existente<input className={campo} required minLength={36} maxLength={36} value={recuperar} onChange={(e) => setRecuperar(e.target.value)} /></label>
      <Boton type="submit" variante="borde" disabled={ocupado}>Recuperar cotización</Boton>
    </form>}
    {id && <div className="mt-4 space-y-3">
      <p className="break-all text-xs">Folio: {id}</p>
      {cotizacion && <p role="status">Estado: <b>{cotizacion.estado}</b> · Total: <b>{moneda(cotizacion.total_centavos)}</b></p>}
      <div className="flex flex-wrap gap-2">
        <Boton type="button" variante="borde" disabled={ocupado} onClick={() => accion("consultar")}>Consultar folio</Boton>
        {cotizacion?.estado === "reservada" && <>
          <Boton type="button" disabled={ocupado} onClick={() => accion("enlace")}>Generar enlace Clip de prueba</Boton>
          <Boton type="button" variante="borde" disabled={ocupado} onClick={() => accion("cancelar")}>Cancelar y liberar</Boton>
        </>}
        {cotizacion?.estado === "enlace" && (sandbox ? <>
          {cotizacion.url?.startsWith("https://dev-pago.payclip.com/") && <Boton as="a" href={cotizacion.url} target="_blank" rel="noopener noreferrer">Pagar con Clip (pruebas)</Boton>}
          <Boton type="button" disabled={ocupado} onClick={() => accion("verificar_pago")}>Verificar pago de prueba</Boton>
        </> : <Boton type="button" disabled={ocupado} onClick={() => accion("simular_pago")}>Simular confirmación de Clip</Boton>)}
        {!cotizacion && !control.current.solicitud && <Boton type="button" variante="borde" disabled={ocupado} onClick={limpiar}>Volver</Boton>}
        {(cotizacion?.estado === "pagada" || cotizacion?.estado === "cancelada") && <Boton type="button" variante="borde" disabled={ocupado} onClick={limpiar}>Nueva cotización</Boton>}
      </div>
    </div>}
    {mensaje && <p className="mt-4 text-terracota" role="alert">{mensaje}</p>}
  </section>;
}
