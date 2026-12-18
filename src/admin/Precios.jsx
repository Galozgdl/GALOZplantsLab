import { useEffect, useState } from "react";
import { supabaseInventario as supabase } from "../lib/supabase";
import { ETAPAS, PLANTAS_BASE } from "../data/plantas";
import { camposPrecios, clavePrecio, indexarPrecios, leerCentavos, tablaPrecios } from "../lib/precios-catalogo.mjs";

const campo = "mt-1 w-full rounded-lg border border-selva/20 bg-white px-3 py-2 text-selva";
const boton = "rounded-lg bg-selva px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";

function PrecioEtapa({ planta, etapa, anterior, guardar }) {
  const inicial = typeof anterior === "number" ? (anterior / 100).toFixed(2) : "";
  const [borrador, setBorrador] = useState(inicial);
  const [estado, setEstado] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const enviar = async (e) => {
    e.preventDefault();
    if (ocupado) return;
    setOcupado(true);
    setEstado({});
    try {
      const precio = leerCentavos(borrador);
      await guardar(planta, etapa.id, anterior, precio);
      setBorrador(precio === null ? "" : (precio / 100).toFixed(2));
      setEstado({ ok: precio === null ? "Guardado: Cotizar." : "Precio guardado." });
    } catch (error) {
      setEstado({ error: error.message });
    } finally {
      setOcupado(false);
    }
  };
  return (
    <form onSubmit={enviar} className="rounded-xl border border-selva/10 bg-papel p-4">
      <label className="block text-sm font-semibold text-selva">
        {etapa.label} · MXN por planta
        <input value={borrador} onChange={(e) => setBorrador(e.target.value)} inputMode="decimal" maxLength={10}
          placeholder="Cotizar" className={campo} disabled={ocupado} />
      </label>
      <button className={boton + " mt-3"} disabled={ocupado} aria-label={`Guardar precio: ${etapa.label}`}>
        {ocupado ? "Guardando…" : "Guardar precio"}
      </button>
      {estado.error && <p role="alert" className="mt-2 text-sm text-red-800">{estado.error}</p>}
      {estado.ok && <p role="status" className="mt-2 text-sm text-selva">{estado.ok}</p>}
    </form>
  );
}

export default function Precios() {
  const [planta, setPlanta] = useState(PLANTAS_BASE[0].slug);
  const [precios, setPrecios] = useState(null);
  const [fallo, setFallo] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let vigente = true;
    Promise.resolve(supabase.from(tablaPrecios).select(camposPrecios)).then(({ data, error }) => {
      if (!vigente) return;
      if (error || !Array.isArray(data)) throw new Error();
      setPrecios(indexarPrecios(data));
    }).catch(() => { if (vigente) setFallo(true); });
    return () => { vigente = false; };
  }, [revision]);

  async function guardar(planta, etapa, anterior, precio) {
    let consulta = supabase.from(tablaPrecios);
    if (anterior === undefined) {
      consulta = consulta.insert({ planta, etapa, precio_centavos: precio });
    } else {
      consulta = consulta.update({ precio_centavos: precio }).eq("planta", planta).eq("etapa", etapa);
      consulta = anterior === null ? consulta.is("precio_centavos", null) : consulta.eq("precio_centavos", anterior);
    }
    const { data, error } = await consulta.select(camposPrecios).maybeSingle();
    if (error?.code === "23505" || (!error && !data)) throw new Error("El precio cambió en otra sesión. Recarga los precios antes de volver a guardar.");
    if (error) throw new Error("No se pudo guardar el precio. Intenta de nuevo.");
    setPrecios((actual) => new Map(actual).set(clavePrecio(data.planta, data.etapa), data.precio_centavos));
  }

  return (
    <section className="mt-6 rounded-2xl border border-selva/10 bg-white/70 p-4 sm:p-6" aria-labelledby="titulo-precios">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="titulo-precios" className="font-display text-3xl font-semibold text-selva">Precios por etapa</h2>
        <button type="button" className="text-sm font-semibold text-selva underline"
          onClick={() => { setPrecios(null); setFallo(false); setRevision((v) => v + 1); }}>Recargar precios</button>
      </div>
      <p className="mb-4 text-sm text-musgo">Asigna un precio por planta y etapa sin cambiar el inventario. Guarda vacío para mostrar «Cotizar».</p>
      {fallo ? <p role="alert">No se pudieron cargar los precios. El inventario se puede usar normalmente.</p> : !precios ? (
        <p role="status">Cargando precios…</p>
      ) : <>
        <label className="block max-w-lg text-sm font-semibold text-selva">
          Planta para editar precios
          <select className={campo} value={planta} onChange={(e) => setPlanta(e.target.value)}>
            {PLANTAS_BASE.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}
          </select>
        </label>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {ETAPAS.map((etapa) => <PrecioEtapa key={clavePrecio(planta, etapa.id)} planta={planta}
            etapa={etapa} anterior={precios.get(clavePrecio(planta, etapa.id))} guardar={guardar} />)}
        </div>
      </>}
    </section>
  );
}
