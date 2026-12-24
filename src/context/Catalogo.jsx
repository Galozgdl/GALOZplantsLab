import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase, supabaseInventario } from "../lib/supabase";
import { camposPublicos } from "../lib/inventario-seguro.js";
import { ETAPAS, PLANTAS, PLANTAS_BASE } from "../data/plantas";
import { ZONAS } from "../data/zonas";
import { INVENTARIO_INICIAL } from "../data/inventario";

import { aplicarPrecios, camposPrecios, indexarPrecios, tablaPrecios } from "../lib/precios-catalogo.mjs";

import { aplicarFichas, camposFichas, camposFotos, camposOrdenFotos, filasFotosCompletas, firmarFotos, tablaFichas, tablaFotos, tablaOrdenFotos } from "../lib/fichas-catalogo.mjs";

const Ctx = createContext(null);
const num = (o, campos) => ({ ...o, ...Object.fromEntries(campos.map((c) => [c, Number(o[c]) || 0])) });
// Precio nulo = "por definir"; no lo convertimos a 0
const precioONulo = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
// Los productos de la BD toman la ilustración de su planta local
const conIlustracion = (d) => {
  const base = PLANTAS_BASE.find((b) => b.slug === d.planta);
  const fondo = d.fondo || base?.fondo || "#E4E6D6";
  return { ...d, fondo, color2: fondo, ilustracion: d.ilustracion || base?.ilustracion || PLANTAS_BASE[0].ilustracion };
};

export function CatalogoProvider({ children }) {
  const [estado, setEstado] = useState({ productos: PLANTAS, zonas: ZONAS, fuente: "local" });
  const [inventario, setInventario] = useState(supabaseInventario ? [] : INVENTARIO_INICIAL);

  const [tarifas, setTarifas] = useState(null);
  useEffect(() => {
    if (!supabaseInventario) return;
    let vigente = true;
    let secuencia = 0;
    const consultar = async () => {
      const turno = ++secuencia;
      try {
        const { data, error } = await supabaseInventario.from(tablaPrecios).select(camposPrecios);
        if (vigente && turno === secuencia) setTarifas(!error && Array.isArray(data) ? indexarPrecios(data) : null);
      } catch {
        if (vigente && turno === secuencia) setTarifas(null);
      }
    };
    consultar();
    window.addEventListener("focus", consultar);
    return () => { vigente = false; window.removeEventListener("focus", consultar); };
  }, []);
  const [fichas, setFichas] = useState(null);
  const [fotos, setFotos] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [errorFotos, setErrorFotos] = useState(false);
  useEffect(() => {
    if (!supabaseInventario) return;
    let vivo = true, id = 0;
    const cargar = () => {
      const turno = ++id;
      const vigente = () => vivo && turno === id;
      void (async () => {
        try {
          const respuesta = await supabaseInventario.from(tablaOrdenFotos).select(camposOrdenFotos, { count: "exact" });
          const filas = filasFotosCompletas(respuesta);
          if (vigente() && filas !== null) setOrdenes(filas);
        } catch { /* Un fallo de orden no oculta imágenes ni destruye el orden anterior. */ }
      })();
      void (async () => {
        try {
          const respuesta = await supabaseInventario.from(tablaFichas).select(camposFichas, { count: "exact" }).order("planta");
          const filas = filasFotosCompletas(respuesta);
          if (vigente() && filas !== null) setFichas(filas);
        } catch { /* La consulta de fichas no debe bloquear la de fotos. */ }
      })();
      void (async () => {
        try {
          const respuesta = await supabaseInventario.from(tablaFotos).select(camposFotos, { count: "exact" }).order("ruta");
          if (!vigente()) return;
          const filas = filasFotosCompletas(respuesta);
          if (filas === null) { setErrorFotos(true); return; }
          setErrorFotos(false);
          // Aplica las exclusiones de inmediato, aunque Storage no pueda firmar.
          setFotos((anteriores) => {
            const urls = new Map((anteriores ?? []).map((f) => [f.ruta, f.url]));
            return filas.map((f) => f.origen === "subida" && !f.oculta && urls.get(f.ruta)
              ? { ...f, url: urls.get(f.ruta) } : f);
          });
          try {
            const listas = await firmarFotos(supabaseInventario, filas);
            if (vigente()) setFotos(listas);
          } catch { /* No desmonta las exclusiones confirmadas. */ }
        } catch { if (vigente()) setErrorFotos(true); }
      })();
    };
    cargar();
    window.addEventListener("focus", cargar);
    const timer = setInterval(() => { if (!document.hidden) cargar(); }, 12 * 60 * 1000);
    return () => { vivo = false; clearInterval(timer); window.removeEventListener("focus", cargar); };
  }, []);
  const productos = useMemo(() => {
    if (!supabaseInventario) return estado.productos;
    if (fichas === null) return []; // No mostrar fichas retiradas hasta verificar el catálogo.
    const catalogo = aplicarFichas(estado.productos, fichas, fotos, ETAPAS, PLANTAS[0], PLANTAS, ordenes);
    return aplicarPrecios(catalogo, tarifas ?? new Map(), tarifas !== null);
  }, [estado.productos, tarifas, fichas, fotos, ordenes]);

  // Inventario que capturan los administradores (tabla "inventario")
  useEffect(() => {
    if (!supabaseInventario) return;
    let vivo = true;
    supabaseInventario
      .from("inventario")
      .select(camposPublicos)
      .then(({ data, error }) => {
        if (!vivo) return;
        if (error) return console.warn("[inventario] temporalmente no disponible");
        setInventario(data || []);
      });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let vivo = true;
    Promise.all([
      supabase.from("productos").select("*").eq("activo", true).order("orden"),
      supabase.from("zonas").select("*").order("orden"),
    ])
      .then(([p, z]) => {
        if (!vivo) return;
        if (p.error || z.error || !p.data?.length || !z.data?.length) {
          console.info("[catálogo] usando datos locales", p.error?.message ?? z.error?.message ?? "(BD vacía)");
          return;
        }
        setEstado({
          productos: p.data.map((d) => conIlustracion({ ...num(d, ["mayoreo_min"]), precio: precioONulo(d.precio), precio_mayoreo: precioONulo(d.precio_mayoreo) })),
          zonas: z.data.map((d) => num(d, ["envio", "minimo"])),
          fuente: "bd",
        });
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  const estadoFotos = !supabaseInventario || fotos !== null ? "listo" : errorFotos ? "error" : "cargando";
  return <Ctx.Provider value={{ ...estado, productos, inventario, estadoFotos }}>{children}</Ctx.Provider>;
}

export const useCatalogo = () => useContext(Ctx);
