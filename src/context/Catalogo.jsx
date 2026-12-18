import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase, supabaseInventario } from "../lib/supabase";
import { camposPublicos } from "../lib/inventario-seguro.js";
import { ETAPAS, PLANTAS, PLANTAS_BASE } from "../data/plantas";
import { ZONAS } from "../data/zonas";
import { INVENTARIO_INICIAL } from "../data/inventario";

import { aplicarPrecios, camposPrecios, indexarPrecios, tablaPrecios } from "../lib/precios-catalogo.mjs";

import { aplicarFichas, camposFichas, camposFotos, firmarFotos, tablaFichas, tablaFotos } from "../lib/fichas-catalogo.mjs";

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
  const [fichas, setFichas] = useState([]);
  const [fotos, setFotos] = useState([]);
  useEffect(() => {
    if (!supabaseInventario) return;
    let vivo = true, id = 0;
    const cargar = async () => {
      const turno = ++id;
      try {
        const [f, a] = await Promise.all([
          supabaseInventario.from(tablaFichas).select(camposFichas),
          supabaseInventario.from(tablaFotos).select(camposFotos).order("ruta"),
        ]);
        if (vivo && turno === id && !f.error) setFichas(f.data ?? []);
        if (a.error) return;
        const filas = a.data ?? [];
        let listas;
        try { listas = await firmarFotos(supabaseInventario, filas); }
        catch { listas = filas; } // Conserva las exclusiones aunque Storage no responda.
        if (vivo && turno === id) setFotos(listas);
      } catch { /* El catálogo base sigue disponible. */ }
    };
    cargar();
    window.addEventListener("focus", cargar);
    const timer = setInterval(() => { if (!document.hidden) cargar(); }, 12 * 60 * 1000);
    return () => { vivo = false; clearInterval(timer); window.removeEventListener("focus", cargar); };
  }, []);
  const productos = useMemo(() => {
    if (!supabaseInventario) return estado.productos;
    const catalogo = aplicarFichas(estado.productos, fichas, fotos, ETAPAS, PLANTAS[0], PLANTAS);
    return aplicarPrecios(catalogo, tarifas ?? new Map(), tarifas !== null);
  }, [estado.productos, tarifas, fichas, fotos]);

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

  return <Ctx.Provider value={{ ...estado, productos, inventario }}>{children}</Ctx.Provider>;
}

export const useCatalogo = () => useContext(Ctx);
