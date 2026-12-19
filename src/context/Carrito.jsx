import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useCatalogo } from "./Catalogo";
import { firmaCotizacion } from "../lib/revisar-cotizacion.js";

const Ctx = createContext(null);
const KEY = "galoz.carrito.v1";
export const EVENTO_AGREGAR = "galoz:agregar";

const leer = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
};

export function CarritoProvider({ children }) {
  const { productos, zonas } = useCatalogo();
  const [items, setItems] = useState(leer); // { [id]: qty }
  const [zonaId, setZonaId] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [firmaRevisada, setFirmaRevisada] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const setQty = useCallback((id, qty) => {
    setItems((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(999, qty);
      return next;
    });
  }, []);

  const agregar = useCallback(
    (id, n = 1) => {
      setItems((prev) => ({ ...prev, [id]: Math.min(999, (prev[id] || 0) + n) }));
      window.dispatchEvent(new Event(EVENTO_AGREGAR));
    },
    []
  );

  const lineas = useMemo(
    () =>
      Object.entries(items)
        .map(([id, qty]) => ({ p: productos.find((p) => String(p.id) === id), qty }))
        .filter((l) => l.p),
    [items, productos]
  );

  const zona = zonas.find((z) => z.id === zonaId) || null;
  const piezas = lineas.reduce((s, l) => s + l.qty, 0);
  const vaciar = () => setItems({});
  const abrirCheckout = () => {
    setFirmaRevisada(firmaCotizacion(lineas, zona));
    setAbierto(false);
    setCheckout(true);
  };

  return (
    <Ctx.Provider
      value={{ items, lineas, piezas, setQty, agregar, vaciar, zona, setZonaId, abierto, setAbierto, checkout, setCheckout, abrirCheckout, firmaRevisada }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCarrito() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCarrito fuera de CarritoProvider");
  return c;
}
