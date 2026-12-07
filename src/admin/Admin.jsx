import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import { ETAPAS, PLANTAS_BASE } from "../data/plantas";
import { ESTADOS } from "../data/inventario";
import { Boton } from "../components/ui";

// Panel de inventario. Solo entran los correos de Google dados de alta en la tabla "admins".

const NUEVA = { planta: PLANTAS_BASE[0].slug, etapa: "in-vitro", estado: "en-proceso", cantidad: 0 };
const nombreDe = (slug) => PLANTAS_BASE.find((p) => p.slug === slug)?.nombre || slug;

function Marco({ children }) {
  return (
    <div className="min-h-svh bg-papel text-tinta">
      <header className="border-b border-selva/10 bg-papel/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <a href="/" className="flex items-center gap-3">
            <img src="/brand/galoz-monograma.svg" alt="" className="size-10" />
            <span>
              <span className="block font-display text-xl leading-none font-semibold text-selva">GALOZ</span>
              <span className="text-[10px] font-semibold tracking-[0.3em] text-terracota uppercase">Inventario</span>
            </span>
          </a>
          <a href="/" className="text-sm text-musgo underline">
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
  const [permiso, setPermiso] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSesion(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!sesion) return setPermiso(null);
    supabase.rpc("es_admin").then(({ data, error }) => setPermiso(error ? false : !!data));
  }, [sesion]);

  if (!supabase)
    return (
      <Marco>
        <Aviso titulo="Falta conectar la base de datos">
          El panel de inventario necesita Supabase. Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY y vuelve a compilar el sitio.
        </Aviso>
      </Marco>
    );

  if (sesion === undefined) return <Marco />;

  const entrar = () => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/admin` } });
  const salir = () => supabase.auth.signOut();

  if (!sesion)
    return (
      <Marco>
        <Aviso titulo="Entrar al inventario">
          <p>Solo para administradores de GALOZ Plants Lab.</p>
          <Boton variante="selva" className="mt-6" onClick={entrar}>
            Entrar con Google
          </Boton>
        </Aviso>
      </Marco>
    );

  if (permiso === null) return <Marco />;

  if (!permiso)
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
      <Inventario correo={sesion.user.email} salir={salir} />
    </Marco>
  );
}

function Inventario({ correo, salir }) {
  const [filas, setFilas] = useState([]);
  const [nueva, setNueva] = useState(NUEVA);
  const [msg, setMsg] = useState(null);
  const [filtro, setFiltro] = useState("");

  const cargar = () =>
    supabase
      .from("inventario")
      .select("*")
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
      .update({ etapa: f.etapa, estado: f.estado, cantidad: Math.max(0, Number(f.cantidad) || 0), actualizado_por: correo })
      .eq("id", f.id);
    avisar(error ? error.message : `Guardado: ${f.nombre}`);
    cargar();
  };

  const agregar = async (e) => {
    e.preventDefault();
    const { error } = await supabase
      .from("inventario")
      .insert({ ...nueva, nombre: nombreDe(nueva.planta), cantidad: Math.max(0, Number(nueva.cantidad) || 0), actualizado_por: correo });
    avisar(error ? error.message : "Planta agregada");
    if (!error) setNueva(NUEVA);
    cargar();
  };

  const borrar = async (f) => {
    if (!window.confirm(`¿Quitar ${f.nombre} (${ETAPAS.find((x) => x.id === f.etapa)?.label}) del inventario?`)) return;
    const { error } = await supabase.from("inventario").delete().eq("id", f.id);
    avisar(error ? error.message : "Fila eliminada");
    cargar();
  };

  const cambiar = (id, k, v) => setFilas((xs) => xs.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const visibles = useMemo(() => filas.filter((f) => f.nombre.toLowerCase().includes(filtro.toLowerCase())), [filas, filtro]);
  const sel = "rounded-lg border border-selva/15 bg-white px-2 py-1.5 text-sm outline-none focus:border-selva";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-semibold text-selva">Inventario</h1>
          <p className="text-sm text-musgo">
            {correo} ·{" "}
            <button onClick={salir} className="cursor-pointer underline">
              Salir
            </button>
          </p>
        </div>
        <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar planta…" className={`${sel} w-56`} />
      </div>

      <form onSubmit={agregar} className="mt-8 grid gap-3 rounded-2xl border border-selva/10 bg-white/70 p-4 sm:grid-cols-[2fr_1fr_1fr_90px_auto] sm:items-end">
        <label className="text-xs font-semibold text-selva">
          Planta
          <select className={`${sel} mt-1 w-full`} value={nueva.planta} onChange={(e) => setNueva({ ...nueva, planta: e.target.value })}>
            {PLANTAS_BASE.map((p) => (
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
        <Boton type="submit" variante="selva" className="!py-2">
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
                <td className="p-3 font-semibold text-selva">{f.nombre}</td>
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
                  <button onClick={() => borrar(f)} className="ml-2 cursor-pointer text-xs text-terracota underline">
                    Quitar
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
