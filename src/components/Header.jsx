import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useCarrito, EVENTO_AGREGAR } from "../context/Carrito";
import { Icono } from "./ui";

export const NAV = [
  { id: "catalogo", label: "Catálogo" },
  { id: "galeria", label: "Galería" },
  { id: "servicios", label: "Servicios" },
  { id: "zonas", label: "Zonas" },
  { id: "como", label: "Cómo pedir" },
  { id: "faq", label: "Preguntas" },
];

export default function Header() {
  const { piezas, setAbierto } = useCarrito();
  const { scrollYProgress } = useScroll();
  const progreso = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [menu, setMenu] = useState(false);
  const menuButton = useRef(null);
  const adminHref = `${import.meta.env.BASE_URL}admin`;
  const [rebote, setRebote] = useState(0);

  useEffect(() => {
    if (!menu) return;
    const cerrarConEscape = (event) => {
      if (event.key !== "Escape") return;
      setMenu(false);
      menuButton.current?.focus();
    };
    const escritorio = window.matchMedia("(min-width: 80rem)");
    const cerrarAlCambiar = (event) => { if (event.matches) setMenu(false); };
    window.addEventListener("keydown", cerrarConEscape);
    escritorio.addEventListener("change", cerrarAlCambiar);
    return () => {
      window.removeEventListener("keydown", cerrarConEscape);
      escritorio.removeEventListener("change", cerrarAlCambiar);
    };
  }, [menu]);

  useEffect(() => {
    const f = () => setRebote((n) => n + 1);
    window.addEventListener(EVENTO_AGREGAR, f);
    return () => window.removeEventListener(EVENTO_AGREGAR, f);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-[65] border-b border-selva/15 bg-papel shadow-[0_10px_30px_-24px_rgb(39_55_32/.6)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-5">
        <a href="#top" onClick={() => setMenu(false)} className="flex shrink-0 items-center gap-1.5 sm:gap-2.5" aria-label="GALOZ Plants Lab, inicio">
          <img src={`${import.meta.env.BASE_URL}brand/galoz-monograma.svg`} alt="" width="40" height="40" className="size-8 sm:size-10" />
          <span className="leading-none">
            <span className="block font-display text-2xl font-semibold tracking-wide text-selva">GALOZ</span>
            <span className="block text-[9px] font-semibold tracking-[0.3em] text-terracota uppercase">Plants Lab</span>
          </span>
        </a>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="rounded-full px-3 py-2 text-sm font-medium text-selva/80 transition-colors hover:bg-selva/5 hover:text-selva">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a href={adminHref} aria-label="Administración" className="inline-flex min-h-11 items-center rounded-full border border-selva/30 px-2.5 text-xs font-semibold text-selva hover:bg-selva/5 focus-visible:outline-2 focus-visible:outline-terracota sm:px-4">
            <span className="sm:hidden">Admin</span>
            <span className="hidden sm:inline">Administración</span>
          </a>
          <motion.button
            key={rebote}
            animate={rebote ? { scale: [1, 1.15, 0.95, 1] } : {}}
            transition={{ duration: 0.45 }}
            type="button"
            onClick={() => { setMenu(false); setAbierto(true); }}
            aria-label={piezas > 0 ? `Mi cotización (${piezas})` : "Mi cotización"}
            className="relative flex cursor-pointer items-center gap-2 min-h-11 min-w-11 justify-center rounded-full bg-selva px-2.5 py-2.5 sm:px-4 text-sm font-semibold text-papel"
          >
            <Icono.bolsa className="size-4" />
            <span className="hidden md:inline">Mi cotización</span>
            {piezas > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-terracota-claro px-1.5 text-xs font-bold text-selva">{piezas}</span>
            )}
          </motion.button>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenu((v) => !v)}
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-selva/30 text-selva focus-visible:outline-2 focus-visible:outline-terracota xl:hidden"
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menu}
            aria-controls="menu-movil"
          >
            <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d={menu ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
        </div>
      </div>

      <nav id="menu-movil" aria-label="Navegación móvil" hidden={!menu} className="max-h-[70vh] max-h-[70dvh] overflow-y-auto overscroll-contain border-t border-selva/15 bg-papel xl:hidden">
        <div className="mx-auto grid max-w-7xl gap-1 px-3 py-2 min-[420px]:grid-cols-2 sm:px-5">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)}
              className="flex min-h-11 items-center rounded-xl px-3 py-1 font-display text-2xl font-semibold text-selva hover:bg-selva/5 focus-visible:outline-2 focus-visible:outline-terracota">
              {n.label}
            </a>
          ))}
        </div>
      </nav>

      <motion.div style={{ scaleX: progreso }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-terracota" />
    </header>
  );
}
