import { useEffect, useRef, useState } from "react";
import { supabaseInventario as supabase } from "../lib/supabase";
import { ETAPAS, PLANTAS } from "../data/plantas";
import { bucketFotos, camposFichas, camposFotos, camposOrdenFotos, filasFotosCompletas, firmarFotos, imagenesDeEtapa, moverImagen, prepararFoto, slugPlanta, tablaFichas, tablaFotos, tablaOrdenFotos, urlFoto } from "../lib/fichas-catalogo.mjs";

import Ilustracion from "../components/Ilustracion";

const campo = "mt-1 w-full rounded-lg border border-selva/20 bg-white px-3 py-2 text-selva";
const boton = "rounded-lg bg-selva px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const secundario = "rounded-lg border border-selva/20 px-3 py-2 text-sm font-semibold text-selva disabled:opacity-50";
const peligro = "rounded-lg border border-red-700/30 px-3 py-2 text-sm font-semibold text-red-800 disabled:opacity-50";
const vacia = { nombre: "", cientifico: "", etiqueta: "" };

function EditarFicha({ planta, plantas, guardar, cancelar }) {
  const [form, setForm] = useState(planta ?? vacia);
  const [mensaje, setMensaje] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  async function enviar(e) {
    e.preventDefault();
    if (enCurso.current) return;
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
    enCurso.current = true;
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
    } catch (error) { setMensaje({ error: error.message }); }
    finally { enCurso.current = false; setOcupado(false); }
  }
  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-3">
      {[["nombre","Nombre comercial",120],["cientifico","Nombre científico (opcional)",150],["etiqueta","Etiqueta (opcional)",50]].map(([k,titulo,limite]) =>
        <label key={k} className="text-sm font-semibold text-selva">{titulo}
          <input className={campo} value={form[k] ?? ""} maxLength={limite} required={k==="nombre"} disabled={ocupado}
            onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
        </label>)}
      <div className="sm:col-span-3">
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={boton} disabled={ocupado}>{ocupado ? "Guardando…" : planta ? "Guardar cambios" : "Agregar planta"}</button>
          <button type="button" className={secundario} disabled={ocupado} onClick={cancelar}>Cancelar</button>
        </div>
        {mensaje?.error && <p role="alert" className="mt-2 text-sm text-red-800">{mensaje.error}</p>}
      </div>
    </form>
  );
}

function FotosFicha({ planta }) {
  const [etapa, setEtapa] = useState(ETAPAS[0].id);
  const [guardadas, setGuardadas] = useState(null);
  const [orden, setOrden] = useState(undefined);
  const mutando = useRef(false);
  const [archivo, setArchivo] = useState(null);
  const [reinicio, setReinicio] = useState(0);
  const [revision, setRevision] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(null);
  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const [respuesta, ordenRespuesta] = await Promise.all([
          supabase.from(tablaFotos).select(camposFotos, { count: "exact" }).eq("planta", planta.slug).eq("etapa", etapa).order("ruta"),
          supabase.from(tablaOrdenFotos).select(camposOrdenFotos).eq("planta", planta.slug).eq("etapa", etapa).maybeSingle(),
        ]);
        const data = filasFotosCompletas(respuesta);
        if (data === null) throw new Error("Consulta incompleta");
        if (activo) {
          setOrden(ordenRespuesta.error ? undefined : ordenRespuesta.data ?? null);
          if (ordenRespuesta.error) setAviso({ error: "No se pudo leer el orden. Puedes gestionar fotos, pero no cambiar su orden hasta recargar." });
        }
        try {
          const filas = await firmarFotos(supabase, data);
          if (activo) setGuardadas(filas);
        } catch {
          if (activo) { setGuardadas(data); setAviso({ error: "No se pudieron cargar todas las miniaturas. Puedes recargar las fotos." }); }
        }
      } catch {
        if (activo) setAviso({ error: "No se pudieron cargar todas las fotos. Recarga e inténtalo de nuevo." });
      }
    })();
    return () => { activo = false; };
  }, [planta.slug, etapa, revision]);
  const modelo = PLANTAS.find((p) => p.planta === planta.slug && p.etapa === etapa) ?? PLANTAS[0];
  const originales = PLANTAS.find((p) => p.planta === planta.slug && p.etapa === etapa)?.fotos ?? [];
  const fotos = imagenesDeEtapa({ planta: planta.slug, etapa, fotos: originales }, guardadas, orden?.orden, true);
  function recargar() { setGuardadas(null); setOrden(undefined); setRevision((v) => v + 1); }

  async function mover(foto, paso) {
    if (mutando.current || ocupado || !guardadas || orden === undefined) return;
    const nuevo = moverImagen(fotos, foto.ruta, paso);
    if (nuevo === fotos) return;
    if (nuevo.length > 500) { setAviso({ error: "No se pudo guardar: el máximo de imágenes ordenables por etapa es 500." }); return; }
    mutando.current = true;
    setOcupado(true);
    setAviso(null);
    try {
      const tabla = supabase.from(tablaOrdenFotos);
      const claves = nuevo.map((f) => f.ruta);
      const consulta = orden
        ? tabla.update({ orden: claves, revision: orden.revision + 1 }).eq("planta", planta.slug).eq("etapa", etapa).eq("revision", orden.revision)
        : tabla.insert({ planta: planta.slug, etapa, orden: claves });
      const { data, error } = await consulta.select(camposOrdenFotos).maybeSingle();
      if (error || !data) throw new Error("No se guardó el orden. Recarga las fotos y vuelve a intentarlo.");
      setOrden(data);
      setAviso({ ok: "Orden guardado." });
    } catch (error) { setAviso({ error: error.message }); }
    finally { mutando.current = false; setOcupado(false); }
  }

  async function subir(e) {
    e.preventDefault();
    if (mutando.current || ocupado || !archivo || !guardadas) return;
    mutando.current = true;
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
    finally { mutando.current = false; setOcupado(false); }
  }

  async function cambiar(foto) {
    if (mutando.current || ocupado || !guardadas || foto.origen === "ilustracion") return;
    mutando.current = true;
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
    finally { mutando.current = false; setOcupado(false); }
  }

  return <div className="mt-6 border-t border-selva/10 pt-5">
    <h3 className="font-display text-2xl font-semibold text-selva">Fotos por etapa</h3>
    <p className="mb-3 text-sm text-musgo">Usa las flechas para guardar el orden de cada etapa; la primera imagen visible aparece en la tarjeta. La ilustración siempre se conserva. Quitar foto la retira del catálogo y de la galería; puedes restaurarla.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label className="text-sm font-semibold text-selva">Etapa de las fotos
        <select className={campo} value={etapa} disabled={ocupado} onChange={(e) => {
          setEtapa(e.target.value); setGuardadas(null); setOrden(undefined); setArchivo(null); setReinicio((r) => r + 1); setAviso(null);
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
    {guardadas && <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {fotos.map((f,i) => <li key={f.ruta} className="min-w-0 rounded-lg border border-selva/10 p-2">
        {f.origen === "ilustracion" ? <div className="aspect-square overflow-hidden rounded-md" style={{ background: modelo.fondo }}>
          <Ilustracion ilustracion={modelo.ilustracion} etapa={etapa} className="h-full w-full" />
        </div> : f.url ? <img className="aspect-square w-full rounded-md object-cover" loading="lazy" src={urlFoto(f.url,import.meta.env.BASE_URL)} alt={`${planta.nombre}, foto ${i+1}`} /> : <div className="aspect-square rounded-md bg-selva/5 p-2 text-xs">Vista previa no disponible</div>}
        <p className="mt-2 text-xs font-semibold text-selva">{i+1}. {f.origen === "ilustracion" ? "Ilustración protegida" : f.oculta ? "Foto retirada" : "Foto visible"}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          <button type="button" disabled={ocupado || orden === undefined || i === 0} className={secundario} aria-label={`Mover imagen ${i+1} antes`} onClick={() => mover(f,-1)}>↑</button>
          <button type="button" disabled={ocupado || orden === undefined || i === fotos.length-1} className={secundario} aria-label={`Mover imagen ${i+1} después`} onClick={() => mover(f,1)}>↓</button>
        </div>
        {f.origen !== "ilustracion" && <button type="button" disabled={ocupado} className="mt-2 block text-sm text-selva underline"
          aria-label={`${f.oculta ? "Mostrar" : "Quitar"} foto ${i+1}`} onClick={() => cambiar(f)}>
          {f.oculta ? "Volver a mostrar" : "Quitar foto"}
        </button>}
      </li>)}
    </ul>}
  </div>;
}

export default function Fichas({ plantas, disponible, guardar }) {
  const [vista, setVista] = useState({ modo: "lista" });
  const [busca, setBusca] = useState("");
  const [verRetiradas, setVerRetiradas] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  const focoLista = useRef(null);
  const enfocarLista = useRef(false);
  const planta = plantas.find((p) => p.slug === vista.slug);
  const visibles = plantas.filter((p) => Boolean(p.archivada) === verRetiradas &&
    p.nombre.toLocaleLowerCase("es-MX").includes(busca.trim().toLocaleLowerCase("es-MX")));

  useEffect(() => {
    if (vista.modo === "lista" && enfocarLista.current) {
      enfocarLista.current = false;
      focoLista.current?.focus();
    }
  }, [vista.modo]);

  function abrir(modo, slug) {
    setMensaje(null);
    setVista({ modo, slug });
  }
  function volver(aviso = null, limpiarFiltro = false) {
    if (limpiarFiltro) setBusca("");
    setMensaje(aviso);
    enfocarLista.current = true;
    setVista({ modo: "lista" });
  }
  async function cambiarVisibilidad() {
    if (!planta || enCurso.current || !["eliminar", "restaurar"].includes(vista.modo)) return;
    const archivada = vista.modo === "eliminar";
    if (Boolean(planta.archivada) === archivada) return;
    enCurso.current = true;
    setOcupado(true);
    setMensaje(null);
    try {
      const tabla = supabase.from(tablaFichas);
      const consulta = planta.revision
        ? tabla.update({ archivada, revision: planta.revision + 1 }).eq("planta", planta.slug).eq("revision", planta.revision)
        : tabla.insert({ planta: planta.slug, nombre: planta.nombre, cientifico: planta.cientifico ?? "",
            etiqueta: planta.etiqueta ?? "", nueva: false, archivada });
      const { data, error } = await consulta.select(camposFichas).maybeSingle();
      if (error?.code === "23505" || (!error && !data)) throw new Error("La ficha cambió en otra sesión. Recarga el panel antes de continuar.");
      if (error) throw new Error("No se pudo cambiar la visibilidad de la ficha.");
      guardar(data);
      volver({ ok: archivada ? "Planta retirada del catálogo." : "Planta restaurada en el catálogo." });
    } catch (error) { setMensaje({ error: error.message }); }
    finally { enCurso.current = false; setOcupado(false); }
  }

  return <section className="mt-6 rounded-2xl border border-selva/10 bg-white/70 p-4 sm:p-6" aria-labelledby="fichas-titulo">
    <h2 id="fichas-titulo" className="font-display text-3xl font-semibold text-selva">Plantas y fotos</h2>
    {!disponible ? <p className="text-sm text-musgo">No se pudieron cargar las fichas. Si no aparecen, recarga el panel.</p> : <>
      {mensaje?.ok && <p role="status" className="my-2 text-sm text-selva">{mensaje.ok}</p>}
      {mensaje?.error && <p role="alert" className="my-2 text-sm text-red-800">{mensaje.error}</p>}
      {vista.modo === "lista" && <>
        <div className="my-4 flex flex-wrap items-end gap-3">
          <label className="w-full text-sm font-semibold text-selva sm:w-64">Buscar ficha
            <input ref={focoLista} value={busca} className={campo} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <button type="button" className={boton} onClick={() => { setVerRetiradas(false); abrir("agregar"); }}>Agregar planta</button>
          <button type="button" className={secundario} aria-pressed={verRetiradas} onClick={() => setVerRetiradas((v) => !v)}>
            {verRetiradas ? "Ver plantas activas" : "Ver plantas retiradas"}
          </button>
        </div>
        {!visibles.length && <p className="text-sm text-musgo">{busca.trim() ? "No hay fichas con esa búsqueda." : verRetiradas ? "No hay plantas retiradas." : "No hay plantas activas."}</p>}
        <ul className="max-h-96 divide-y divide-selva/10 overflow-y-auto rounded-lg border border-selva/10">
          {visibles.map((p) => <li key={p.slug} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="break-words font-semibold text-selva">{p.nombre}</span>
            <div className="flex flex-wrap gap-2">
              {verRetiradas
                ? <button type="button" className={secundario} aria-label={`Restaurar ${p.nombre}`} onClick={() => abrir("restaurar", p.slug)}>Restaurar</button>
                : <>
                  <button type="button" className={secundario} aria-label={`Editar ${p.nombre}`} onClick={() => abrir("editar", p.slug)}>Editar</button>
                  <button type="button" className={peligro} aria-label={`Eliminar ${p.nombre}`} onClick={() => abrir("eliminar", p.slug)}>Eliminar</button>
                </>}
            </div>
          </li>)}
        </ul>
      </>}
      {(vista.modo === "agregar" || (vista.modo === "editar" && planta)) && <>
        <h3 className="mb-3 mt-4 font-display text-2xl text-selva">{planta ? `Editar: ${planta.nombre}` : "Agregar una planta"}</h3>
        <EditarFicha key={planta?.slug ?? "nueva"} planta={planta} plantas={plantas} cancelar={() => volver()}
          guardar={(f) => { guardar(f); volver({ ok: planta ? "Cambios guardados." : "Planta agregada. En Editar puedes subir sus fotos." }, !planta); }} />
        {planta && <FotosFicha key={planta.slug} planta={planta} />}
      </>}
      {["eliminar", "restaurar"].includes(vista.modo) && planta && <div className="mt-4 rounded-xl border border-selva/15 p-4">
        <h3 className="font-display text-2xl text-selva">{vista.modo === "eliminar" ? "Eliminar" : "Restaurar"} {planta.nombre}</h3>
        <p className="mb-3 text-sm text-musgo">{vista.modo === "eliminar"
          ? "Se retirará de todas las etapas del catálogo y de la galería. Se conservan las existencias, precios y fotos para poder restaurarla."
          : "Volverá a aparecer con sus precios y con las fotos que estaban visibles."}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secundario} disabled={ocupado} onClick={() => volver()}>Cancelar</button>
          <button type="button" className={vista.modo === "eliminar" ? peligro : boton} disabled={ocupado} onClick={cambiarVisibilidad}>
            {ocupado ? "Guardando…" : vista.modo === "eliminar" ? "Confirmar eliminación" : "Confirmar restauración"}
          </button>
        </div>
      </div>}
    </>}
  </section>;
}
