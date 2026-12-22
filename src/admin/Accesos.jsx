import { useEffect, useRef, useState } from "react";
import { supabaseInventario as supabase } from "../lib/supabase";
import { correoTitular, nivelesGaloz, normalizarCorreo } from "../lib/accesos-galoz.mjs";
import { camposPublicos } from "../lib/inventario-seguro.js";
import { ETAPAS, PLANTAS_BASE } from "../data/plantas";

const campo="rounded-lg border border-selva/20 bg-white px-3 py-2 text-selva";
const boton="rounded-lg bg-selva px-4 py-2 text-sm font-semibold text-white disabled:opacity-50";
const rolesEditables=["editor","consulta","suspendido"];

export function Accesos() {
  const [cuentas,setCuentas]=useState(null), [correo,setCorreo]=useState("");
  const [nuevo,setNuevo]=useState("consulta"), [cambios,setCambios]=useState({});
  const [ocupado,setOcupado]=useState(false), [aviso,setAviso]=useState(null);
  const [revision,setRevision]=useState(0), [confirmar,setConfirmar]=useState(null);
  const enCurso=useRef(false);
  useEffect(()=>{
    let vigente=true;
    (async()=>{
      try {
        const {data,error,count}=await supabase.from("admins").select("email,nivel,actualizado",{count:"exact"}).order("email");
        if(error || !data || count!==data.length) throw Error();
        if(vigente) setCuentas(data);
      } catch {
        if(vigente){setCuentas(null);setAviso({error:"No se pudo cargar la lista completa. Actualiza e inténtalo de nuevo."});}
      }
    })();
    return ()=>{vigente=false;};
  },[revision]);

  async function guardar(email,nivel,anterior=null) {
    if(enCurso.current || !cuentas || email===correoTitular) return;
    enCurso.current=true;
    setOcupado(true);
    setAviso(null);
    try {
      const base=supabase.from("admins");
      const consulta=anterior
        ? base.update({nivel}).eq("email",email).eq("nivel",anterior)
        : base.insert({email,nivel});
      const {data,error}=await consulta.select("email,nivel,actualizado").single();
      if(error || data?.nivel!==nivel) {
        setAviso({error:error?.code==="23505" ? "Ese correo ya existe. Modifica el permiso en su fila." : "No se confirmó el cambio. Actualiza la lista antes de volver a intentarlo."});
        return;
      }
      setCuentas(xs=>[...xs.filter(x=>x.email!==email),data].sort((a,b)=>a.email.localeCompare(b.email)));
      setCambios(xs=>Object.fromEntries(Object.entries(xs).filter(([k])=>k!==email)));
      if(!anterior){setCorreo("");setNuevo("consulta");}
      setConfirmar(null);
      setAviso({ok:"Permiso guardado."});
    } catch {
      setAviso({error:"No se confirmó el cambio. Actualiza la lista antes de volver a intentarlo."});
    } finally {enCurso.current=false;setOcupado(false);}
  }
  function alta(e) {
    e.preventDefault();
    const email=normalizarCorreo(correo);
    if(!email || email===correoTitular) return setAviso({error:"Escribe un correo válido que no sea el del titular."});
    if(cuentas?.some(x=>x.email===email)) return setAviso({error:"Ese correo ya existe. Modifica el permiso en su fila."});
    guardar(email,nuevo);
  }
  return <section aria-labelledby="galoz-accesos" className="mt-5 rounded-3xl border border-selva/10 bg-white/80 p-5 sm:p-7">
    <h2 id="galoz-accesos" className="font-display text-4xl font-semibold text-selva">Usuarios y permisos</h2>
    <p className="mt-2 text-sm text-musgo">Autoriza el correo exacto con el que la persona entra con Google. No se envía ningún correo.</p>
    <p className="mt-2 text-sm text-musgo"><b>Editor:</b> cambia inventario, fichas, precios y fotos. <b>Solo consulta:</b> ve existencias sin editarlas. El catálogo público no cambia.</p>
    <form onSubmit={alta} className="my-5 flex flex-wrap items-end gap-3">
      <label className="grid min-w-0 flex-1 gap-1 text-sm" htmlFor="galoz-email">Correo de Google
        <input id="galoz-email" type="email" required maxLength={254} autoComplete="off" value={correo} onChange={e=>setCorreo(e.target.value)} className={campo} />
      </label>
      <label className="grid gap-1 text-sm">Permiso nuevo
        <select className={campo} value={nuevo} onChange={e=>setNuevo(e.target.value)}>
          <option value="consulta">Solo consulta</option><option value="editor">Editor</option>
        </select>
      </label>
      <button className={boton} disabled={ocupado || !cuentas}>Autorizar correo</button>
    </form>
    {aviso && <p role={aviso.error?"alert":"status"} className="my-3 rounded-lg bg-salvia/30 p-3 text-sm">{aviso.error??aviso.ok}</p>}
    <button type="button" className="mb-4 text-sm text-musgo underline" disabled={ocupado} onClick={()=>{setAviso(null);setConfirmar(null);setCambios({});setCuentas(null);setRevision(v=>v+1);}}>Actualizar lista</button>
    {!cuentas && !aviso?.error && <p role="status">Cargando accesos…</p>}
    <ul className="divide-y divide-selva/10">
      {cuentas?.map(c=>{
        const titular=c.email===correoTitular, nivel=cambios[c.email]??c.nivel;
        return <li key={c.email} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <span className="min-w-0 break-all text-sm text-selva">{c.email} <small className="block text-musgo">{titular?"Titular protegido":nivelesGaloz[c.nivel]}</small></span>
          {!titular && <div className="flex flex-wrap items-center gap-2">
            <select aria-label={`Permiso de ${c.email}`} className={campo} disabled={ocupado} value={nivel} onChange={e=>{setConfirmar(null);setCambios(x=>({...x,[c.email]:e.target.value}));}}>
              {rolesEditables.map(r=><option key={r} value={r}>{nivelesGaloz[r]}</option>)}
            </select>
            {confirmar===c.email && nivel==="suspendido" ? <>
              <button type="button" disabled={ocupado} className={boton} onClick={()=>guardar(c.email,nivel,c.nivel)}>Confirmar suspensión</button>
              <button type="button" className="text-sm underline" onClick={()=>setConfirmar(null)}>Cancelar</button>
            </> : <button type="button" disabled={ocupado || nivel===c.nivel} className={boton} onClick={()=>nivel==="suspendido" ? setConfirmar(c.email) : guardar(c.email,nivel,c.nivel)}>Guardar permiso</button>}
          </div>}
        </li>;
      })}
    </ul>
  </section>;
}

export function ConsultaInventario() {
  const [filas,setFilas]=useState(null),[error,setError]=useState(false);
  useEffect(()=>{
    let vigente=true;
    Promise.resolve(supabase.from("inventario").select(camposPublicos).order("planta")).then(({data,error})=>{
      if(vigente){setFilas(data);setError(!!error);}
    }).catch(()=>{if(vigente)setError(true);});
    return ()=>{vigente=false;};
  },[]);
  if(error) return <p role="alert">No se pudo consultar el inventario.</p>;
  if(!filas) return <p role="status">Cargando inventario…</p>;
  if(!filas.length) return <p>No hay plantas en el inventario.</p>;
  return <div className="mt-5 overflow-x-auto rounded-xl border border-selva/10 bg-white/80">
    <table className="w-full text-left text-sm"><thead><tr>{["Planta","Etapa","Estado","Cantidad"].map(t=><th scope="col" className="p-3" key={t}>{t}</th>)}</tr></thead>
      <tbody>{filas.map(({planta,etapa,estado,cantidad},i)=><tr className="border-t border-selva/10" key={`${planta}/${etapa}/${i}`}>
        <td className="p-3">{PLANTAS_BASE.find(p=>p.slug===planta)?.nombre??planta}</td>
        <td className="p-3">{ETAPAS.find(e=>e.id===etapa)?.label??etapa}</td><td className="p-3">{estado.replaceAll("-"," ")}</td><td className="p-3">{cantidad}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
