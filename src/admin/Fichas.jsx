import { useEffect, useState } from "react";
import { supabaseInventario as supabase } from "../lib/supabase";
import { ETAPAS, PLANTAS } from "../data/plantas";
import { bucketFotos, camposFichas, camposFotos, firmarFotos, prepararFoto, slugPlanta, tablaFichas, tablaFotos, urlFoto } from "../lib/fichas-catalogo.mjs";

const campo = "mt-1 w-full rounded-lg border border-selva/20 bg-white px-3 py-2 text-selva";
const boton = "rounded-lg bg-selva px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const vacia = { nombre: "", cientifico: "", etiqueta: "" };

function EditarFicha({ planta, plantas, guardar }) {
  const [form, setForm] = useState(planta ?? vacia);
  const [mensaje, setMensaje] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  async function enviar(e) {
    e.preventDefault();
    if (ocupado) return;
    const valores = Object.fromEntries(Object.keys(vacia).map((k) => [k, (form[k] ?? "").trim()]));
    const clave = planta?.slug ?? slugPlanta(valores.nombre);
    if (valores.nombre.length < 2 || !clave) {
      setMensaje({ error: "Escribe un nombre válido para la planta." });
      return;
    }
    if (!planta && plantas.some((p) => p.slug === clave)) {
      setMensaje({ error: "Ya existe una planta con ese nombre. Selecciónala para editarla." });
      return;
    }
    setOcupado(true);
    setMensaje(null);
    try {
      let consulta = supabase.from(tablaFichas);
      consulta = planta?.revision
        ? consulta.update({ ...valores, revision: planta.revision + 1 }).eq("planta", clave).eq("revision", planta.revision)
        : consulta.insert({ ...valores, planta: clave, nueva: !planta });
      const { data, error } = await consulta.select(camposFichas).maybeSingle();
      if (error?.code === "23505" || (!error && !data)) throw new Error("La ficha cambió en otra sesión. Recarga antes de volver a guardar.");
      if (error) throw new Error("No se pudo guardar la ficha.");
      guardar(data);
      setMensaje({ ok: "Ficha guardada." });
    } catch (error) { setMensaje({ error: error.message }); }
    finally { setOcupado(false); }
  }
  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-3">
      {[["nombre","Nombre comercial",120],["cientifico","Nombre científico (opcional)",150],["etiqueta","Etiqueta (opcional)",50]].map(([k,titulo,limite]) =>
        <label key={k} className="text-sm font-semibold text-selva">{titulo}
          <input className={campo} value={form[k] ?? ""} maxLength={limite} required={k==="nombre"} disabled={ocupado}
            onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
        </label>)}
      <div className="sm:col-span-3">
        <button className={boton} disabled={ocupado}>{ocupado ? "Guardando…" : planta ? "Guardar ficha" : "Agregar al catálogo"}</button>
        {mensaje?.error && <p role="alert" className="mt-2 text-sm text-red-800">{mensaje.error}</p>}
        {mensaje?.ok && <p role="status" className="mt-2 text-sm text-selva">{mensaje.ok}</p>}
      </div>
    </form>
  );
}

function FotosFicha({ planta }) {
  const [etapa, setEtapa] = useState(ETAPAS[0].id);
  const [guardadas, setGuardadas] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [reinicio, setReinicio] = useState(0);
  const [revision, setRevision] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(null);
  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const { data, error } = await supabase.from(tablaFotos).select(camposFotos).eq("planta", planta.slug).eq("etapa", etapa).order("ruta");
        if (error) throw error;
        const filas = await firmarFotos(supabase, data ?? []);
        if (activo) setGuardadas(filas);
      } catch {
        if (activo) setAviso({ error: "No se pudieron cargar todas las fotos. Recarga e inténtalo de nuevo." });
      }
    })();
    return () => { activo = false; };
  }, [planta.slug, etapa, revision]);
  const originales = PLANTAS.find((p) => p.planta === planta.slug && p.etapa === etapa)?.fotos ?? [];
  const fotos = (guardadas ?? []).filter((f) => f.origen === "subida").concat(originales.map((ruta) =>
    guardadas?.find((f) => f.ruta === ruta) ?? { ruta, origen: "base", oculta:false, url:ruta }));
  function recargar() { setGuardadas(null); setRevision((v) => v + 1); }

  async function subir(e) {
    e.preventDefault();
    if (ocupado || !archivo || !guardadas) return;
    setOcupado(true);
    setAviso(null);
    try {
      const imagen = await prepararFoto(archivo);
      const extension = imagen.type === "image/jpeg" ? "jpg" : "webp";
      const ruta = `${planta.slug}/${etapa}/${crypto.randomUUID()}.${extension}`;
      const { error: errorSubir } = await supabase.storage.from(bucketFotos).upload(ruta, imagen, { contentType: imagen.type, cacheControl: "60" });
      if (errorSubir) throw new Error("No se pudo subir la imagen.");
      const { error } = await supabase.from(tablaFotos).insert({ planta:planta.slug, etapa, ruta, origen:"subida", oculta:false });
      if (error) throw new Error("La imagen no quedó publicada. Recarga para verificar antes de volver a subirla.");
      setArchivo(null);
      setReinicio((r) => r + 1);
      setAviso({ ok: "Foto agregada." });
      recargar();
    } catch (error) { setAviso({ error: error.message }); }
    finally { setOcupado(false); }
  }

  async function cambiar(foto) {
    if (ocupado || !guardadas) return;
    setOcupado(true);
    setAviso(null);
    try {
      const existe = guardadas.some((f) => f.ruta === foto.ruta);
      const consulta = existe
        ? supabase.from(tablaFotos).update({ oculta: !foto.oculta }).eq("ruta", foto.ruta).eq("oculta",foto.oculta)
        : supabase.from(tablaFotos).insert({ planta:planta.slug, etapa, ruta:foto.ruta, origen:"base", oculta:true });
      const { data, error } = await consulta.select(camposFotos).maybeSingle();
      if (error || !data) throw new Error("No se pudo cambiar la visibilidad. Recarga e inténtalo de nuevo.");
      setAviso({ ok: data.oculta ? "Foto retirada del catálogo." : "Foto visible en el catálogo." });
      recargar();
    } catch (error) { setAviso({ error: error.message }); }
    finally { setOcupado(false); }
  }

  return <div className="mt-6 border-t border-selva/10 pt-5">
    <h3 className="font-display text-2xl font-semibold text-selva">Fotos por etapa</h3>
    <p className="mb-3 text-sm text-musgo">Quitar retira la foto del catálogo y la galería. Puedes volver a mostrarla.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm font-semibold text-selva">Etapa de las fotos
        <select className={campo} value={etapa} disabled={ocupado} onChange={(e) => {
          setEtapa(e.target.value); setGuardadas(null); setArchivo(null); setReinicio((r) => r + 1); setAviso(null);
        }}>{ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}</select>
      </label>
      <button type="button" className="pb-2 text-sm text-selva underline" disabled={ocupado}
        onClick={() => { setAviso(null); recargar(); }}>Recargar fotos</button>
    </div>
    <form onSubmit={subir} className="my-3 flex flex-wrap items-end gap-3">
      <label className="text-sm font-semibold text-selva">Seleccionar foto
        <input key={reinicio} className={campo} type="file" accept="image/jpeg,image/png,image/webp"
          disabled={ocupado || !guardadas} onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
      </label>
      <button className={boton} disabled={ocupado || !guardadas || !archivo}>{ocupado ? "Procesando…" : "Subir foto"}</button>
    </form>
    {aviso?.error && <p role="alert" className="text-sm text-red-800">{aviso.error}</p>}
    {aviso?.ok && <p role="status" className="text-sm text-selva">{aviso.ok}</p>}
    {guardadas && !fotos.length && <p className="text-sm text-musgo">Sin fotos en esta etapa.</p>}
    {guardadas && <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
      {fotos.map((f,i) => <li key={f.ruta} className="rounded-lg border border-selva/10 p-2">
        {f.url && <img className="aspect-square w-full rounded-md object-cover" loading="lazy" src={urlFoto(f.url,import.meta.env.BASE_URL)} alt={`${planta.nombre}, foto ${i+1}`} />}
        <button type="button" disabled={ocupado} className="mt-2 block text-sm text-selva underline"
          aria-label={`${f.oculta ? "Mostrar" : "Quitar"} foto ${i+1}`} onClick={() => cambiar(f)}>
          {f.oculta ? "Volver a mostrar" : "Quitar"}
        </button>
      </li>)}
    </ul>}
  </div>;
}

export default function Fichas({ plantas, disponible, guardar }) {
  const [recienCreada, setRecienCreada] = useState(null);
  const [seleccion, setSeleccion] = useState(plantas[0]?.slug ?? "");
  const planta = plantas.find((p) => p.slug === seleccion);
  return <section className="mt-6 rounded-2xl border border-selva/10 bg-white/70 p-4 sm:p-6" aria-labelledby="fichas-titulo">
    <h2 id="fichas-titulo" className="font-display text-3xl font-semibold text-selva">Plantas y fotos</h2>
    {!disponible ? <p className="text-sm text-musgo">El editor de fichas no está disponible. El inventario y los precios siguen separados.</p> : <>
      <label className="my-4 block max-w-xl text-sm font-semibold text-selva">Planta para editar
        <select className={campo} value={seleccion} onChange={(e) => { setSeleccion(e.target.value); setRecienCreada(null); }}>
          <option value="">Agregar una planta nueva…</option>
          {plantas.map((p) => <option key={p.slug} value={p.slug}>{p.nombre}</option>)}
        </select>
      </label>
      <EditarFicha key={seleccion} planta={planta} plantas={plantas} guardar={(f) => { guardar(f); setSeleccion(f.planta); if (!planta) setRecienCreada(f.nombre); }} />
      {recienCreada && <p role="status" className="text-sm text-selva">Se agregó {recienCreada}. Ya puedes subir fotos y asignar precios.</p>}
      {planta && <FotosFicha key={planta.slug} planta={planta} />}
    </>}
  </section>;
}
