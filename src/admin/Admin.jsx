import { useEffect, useMemo, useState } from "react";
import { supabaseInventario as supabase } from "../lib/supabase";
import { camposAdmin, cambiosInventario } from "../lib/inventario-seguro.js";
import { ETAPAS, PLANTAS_BASE } from "../data/plantas";
import { ESTADOS } from "../data/inventario";
import { Boton } from "../components/ui";
import Precios from "./Precios";
import Fichas from "./Fichas";
import { camposFichas, filasFotosCompletas, plantasAdministrables, tablaFichas } from "../lib/fichas-catalogo.mjs";

import { Accesos, ConsultaInventario } from "./Accesos";
import { panelGaloz, nivelesGaloz } from "../lib/accesos-galoz.mjs";

const NUEVA = { planta: PLANTAS_BASE[0].slug, etapa: "in-vitro", estado: "en-proceso", cantidad: 0 };


function Marco({ children }) {
  return (
    <div className="min-h-svh bg-papel text-tinta">
      <header className="border-b border-selva/10 bg-papel/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <a href={import.meta.env.BASE_URL} className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}brand/galoz-monograma.svg`} alt="" className="size-10" />
            <span>
              <span className="block font-display text-xl leading-none font-semibold text-selva">GALOZ</span>
              <span className="text-[10px] font-semibold tracking-[0.3em] text-terracota uppercase">Inventario</span>
            </span>
          </a>
          <a href={import.meta.env.BASE_URL} className="text-sm text-musgo underline">
            Ver sitio
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  );
}

function Aviso({ titulo, children }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-selva/10 bg-white/70 p-8 text-center">
      <h1 className="font-display text-4xl font-semibold text-selva">{titulo}</h1>
      <div className="mt-4 text-musgo">{children}</div>
    </div>
  );
}

export default function Admin() {
  const [sesion, setSesion] = useState(undefined);
  const [validacion, setValidacion] = useState(null);
  const [reintento, setReintento] = useState(0);
  const token = sesion?.access_token;
  const [errorLogin, setErrorLogin] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!token) return;
    let vivo = true;
    (async () => {
      try {
        const {data,error}=await supabase.rpc("galoz_mi_nivel");
        if(vivo) setValidacion({token,reintento,nivel:panelGaloz(data),error:!!error});
      } catch {
        if(vivo) setValidacion({token,reintento,nivel:"sin-acceso",error:true});
      }
    })();
    return () => { vivo = false; };
  }, [token,reintento]);

  if (!supabase)
    return (
      <Marco>
        <Aviso titulo="Falta conectar la base de datos">
          El panel de inventario necesita Supabase. Agrega VITE_GALOZ_INVENTARIO_URL y VITE_GALOZ_INVENTARIO_PUBLIC_KEY y vuelve a compilar el sitio.
        </Aviso>
      </Marco>
    );

  if (sesion === undefined) return <Marco />;

  const entrar = async () => {
    setErrorLogin("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: new URL(`${import.meta.env.BASE_URL}admin`, window.location.origin).href, skipBrowserRedirect: true },
    }).then((resultado) => {
      // Sólo seguimos el destino OAuth obtenido directamente de Supabase.
      if (!resultado.error && resultado.data?.url) window.location.assign(resultado.data.url);
      return resultado;
    });
    if (error) setErrorLogin("No se pudo iniciar sesión. Prueba más tarde.");
  };
  const salir = () => supabase.auth.signOut();

  if (!sesion)
    return (
      <Marco>
        <Aviso titulo="Entrar al inventario">
          <p>Solo para administradores de GALOZ Plants Lab.</p>
          <Boton variante="selva" className="mt-6" onClick={entrar}>
            Entrar con Google
          </Boton>
          {errorLogin && <p role="alert" className="mt-3 text-sm">{errorLogin}</p>}
        </Aviso>
      </Marco>
    );

  if (!validacion || validacion.token !== token || validacion.reintento !== reintento) return <Marco><p role="status">Verificando acceso…</p></Marco>;
  if (validacion.error) return <Marco><Aviso titulo="Acceso no verificado"><p>No se pudo comprobar tu permiso.</p><Boton variante="borde" className="mt-4" onClick={()=>setReintento(x=>x+1)}>Reintentar</Boton></Aviso></Marco>;

  if (validacion.nivel === "sin-acceso")
    return (
      <Marco>
        <Aviso titulo="Sin permiso">
          <p>
            La cuenta <b>{sesion.user.email}</b> no está dada de alta como administradora.
          </p>
          <Boton variante="borde" className="mt-6" onClick={salir}>
            Salir
          </Boton>
        </Aviso>
      </Marco>
    );

  return (
    <Marco>
      <PanelAutorizado key={sesion.user.id+":"+validacion.nivel} nivel={validacion.nivel} correo={sesion.user.email} salir={salir} />
    </Marco>
  );
}

function PanelAutorizado({ nivel, correo, salir }) {
  const [vista,setVista]=useState("inventario");
  const titular=nivel==="titular";
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-selva/10 bg-white/70 p-4">
      <p className="min-w-0 break-all text-sm text-musgo">{correo} · {nivelesGaloz[nivel]}</p>
      <button type="button" className="text-sm text-selva underline" onClick={salir}>Salir</button>
    </div>
    {titular && <nav aria-label="Administración de GALOZ" className="my-5 flex flex-wrap gap-2">
      {[["inventario","Inventario"],["accesos","Usuarios y permisos"]].map(([id,texto])=>
        <button type="button" key={id} aria-pressed={vista===id} onClick={()=>setVista(id)}
          className={`rounded-full border border-selva/20 px-4 py-2 text-sm font-semibold ${vista===id?"bg-selva text-white":"bg-white text-selva"}`}>{texto}</button>)}
    </nav>}
    {titular && vista==="accesos" ? <Accesos /> :
      nivel==="consulta" ? <section className="mt-6"><h1 className="font-display text-4xl font-semibold text-selva">Inventario · Solo consulta</h1><ConsultaInventario /></section> : <Inventario />}
  </>;
}

function Inventario() {
  const [filas, setFilas] = useState([]);
  const [nueva, setNueva] = useState(NUEVA);
  const [msg, setMsg] = useState(null);
  const [filtro, setFiltro] = useState("");

  const [fichas, setFichas] = useState(null);
  useEffect(() => {
    let vigente = true;
    Promise.resolve(supabase.from(tablaFichas).select(camposFichas, { count: "exact" }).order("planta")).then((resultado) => {
      const filas = filasFotosCompletas(resultado);
      if (vigente && filas !== null) setFichas(filas);
    }).catch(() => {});
    return () => { vigente = false; };
  }, []);
  const plantas = useMemo(() => plantasAdministrables(PLANTAS_BASE, fichas ?? []), [fichas]);
  const plantasActivas = plantas.filter((p) => !p.archivada);
  const nombreDe = (slug, respaldo = slug) => plantas.find((p) => p.slug === slug)?.nombre || respaldo;

  const cargar = () =>
    supabase
      .from("inventario")
      .select(camposAdmin)
      .order("nombre")
      .then(({ data, error }) => (error ? setMsg(error.message) : setFilas(data)));

  useEffect(() => {
    cargar();
  }, []);

  const avisar = (t) => {
    setMsg(t);
    setTimeout(() => setMsg(null), 2500);
  };

  const guardar = async (f) => {
    const { error } = await supabase
      .from("inventario")
      .update(cambiosInventario(f))
      .eq("id", f.id);
    avisar(error ? error.message : `Guardado: ${nombreDe(f.planta, f.nombre)}`);
    cargar();
  };

  const agregar = async (e) => {
    e.preventDefault();
    const planta = plantasActivas.find((p) => p.slug === nueva.planta) ?? plantasActivas[0];
    if (!planta || fichas === null) return;
    const { error } = await supabase
      .from("inventario")
      .insert({ planta: planta.slug, nombre: planta.nombre, ...cambiosInventario(nueva) });
    avisar(error ? error.message : "Planta agregada");
    if (!error) setNueva(NUEVA);
    cargar();
  };

  const cambiar = (id, k, v) => setFilas((xs) => xs.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const visibles = useMemo(() => filas.filter((f) => nombreDe(f.planta, f.nombre).toLowerCase().includes(filtro.toLowerCase())), [filas, filtro, plantas]);
  const sel = "rounded-lg border border-selva/15 bg-white px-2 py-1.5 text-sm outline-none focus:border-selva";

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-semibold text-selva">Inventario</h1>

        </div>
        <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar planta…" className={`${sel} w-56`} />
      </div>

      <Fichas plantas={plantas} disponible={fichas !== null}
        guardar={(nuevaFicha) => setFichas((fs) => [...(fs ?? []).filter((f) => f.planta !== nuevaFicha.planta), nuevaFicha])} />
      <Precios plantas={plantasActivas} />

      <form onSubmit={agregar} className="mt-8 grid gap-3 rounded-2xl border border-selva/10 bg-white/70 p-4 sm:grid-cols-[2fr_1fr_1fr_90px_auto] sm:items-end">
        <label className="text-xs font-semibold text-selva">
          Planta
          <select className={`${sel} mt-1 w-full`} value={plantasActivas.some((p) => p.slug === nueva.planta) ? nueva.planta : (plantasActivas[0]?.slug ?? "")} onChange={(e) => setNueva({ ...nueva, planta: e.target.value })}>
            {plantasActivas.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-selva">
          Etapa
          <select className={`${sel} mt-1 w-full`} value={nueva.etapa} onChange={(e) => setNueva({ ...nueva, etapa: e.target.value })}>
            {ETAPAS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-selva">
          Estatus
          <select className={`${sel} mt-1 w-full`} value={nueva.estado} onChange={(e) => setNueva({ ...nueva, estado: e.target.value })}>
            {ESTADOS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-selva">
          Cantidad
          <input type="number" min="0" className={`${sel} mt-1 w-full`} value={nueva.cantidad} onChange={(e) => setNueva({ ...nueva, cantidad: e.target.value })} />
        </label>
        <Boton type="submit" variante="selva" className="!py-2" disabled={fichas === null || !plantasActivas.length}>
          Agregar
        </Boton>
      </form>

      {msg && <p className="mt-4 rounded-xl bg-salvia/30 px-3 py-2 text-sm text-selva">{msg}</p>}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-selva/10 bg-white/70">
        <table className="w-full text-sm">
          <thead className="text-left text-xs tracking-[0.12em] text-musgo uppercase">
            <tr>
              <th className="p-3">Planta</th>
              <th className="p-3">Etapa</th>
              <th className="p-3">Estatus</th>
              <th className="p-3">Cantidad</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-selva/10">
            {visibles.map((f) => (
              <tr key={f.id}>
                <td className="p-3 font-semibold text-selva">{nombreDe(f.planta, f.nombre)}</td>
                <td className="p-3">
                  <select className={sel} value={f.etapa} onChange={(e) => cambiar(f.id, "etapa", e.target.value)}>
                    {ETAPAS.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <select className={sel} value={f.estado} onChange={(e) => cambiar(f.id, "estado", e.target.value)}>
                    {ESTADOS.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <input type="number" min="0" className={`${sel} w-20`} value={f.cantidad} onChange={(e) => cambiar(f.id, "cantidad", e.target.value)} />
                </td>
                <td className="p-3 whitespace-nowrap">
                  <button onClick={() => guardar(f)} className="cursor-pointer rounded-full bg-selva px-4 py-1.5 text-xs font-semibold text-papel">
                    Guardar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visibles.length && <p className="p-6 text-center text-musgo">No hay plantas en el inventario.</p>}
      </div>
    </div>
  );
}
