import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { PLANTAS } from "../data/plantas";
import { ZONAS } from "../data/zonas";

const Ctx = createContext(null);
const num = (o, campos) => ({ ...o, ...Object.fromEntries(campos.map((c) => [c, Number(o[c]) || 0])) });

export function CatalogoProvider({ children }) {
  const [estado, setEstado] = useState({ productos: PLANTAS, zonas: ZONAS, fuente: "local" });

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
          productos: p.data.map((d) => num(d, ["precio", "precio_mayoreo", "mayoreo_min"])),
          zonas: z.data.map((d) => num(d, ["envio", "minimo"])),
          fuente: "bd",
        });
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  return <Ctx.Provider value={estado}>{children}</Ctx.Provider>;
}

export const useCatalogo = () => useContext(Ctx);
