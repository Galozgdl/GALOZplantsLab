import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from "motion/react";
import { useCarrito, EVENTO_AGREGAR } from "../context/Carrito";
import { Icono, cx } from "./ui";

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
  const { scrollY, scrollYProgress } = useScroll();
  const progreso = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const [solido, setSolido] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [menu, setMenu] = useState(false);
  const [rebote, setRebote] = useState(0);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolido(y > 24);
    setOculto(y > 160 && y > prev && !menu);
  });

  useEffect(() => {
    const f = () => setRebote((n) => n + 1);
    window.addEventListener(EVENTO_AGREGAR, f);
    return () => window.removeEventListener(EVENTO_AGREGAR, f);
  }, []);

  return (
    <motion.header
      animate={{ y: oculto ? -96 : 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cx(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        solido ? "bg-papel/85 shadow-[0_10px_30px_-24px_rgb(39_55_32/.6)] backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" className="flex items-center gap-2.5" aria-label="GALOZ Plants Lab, inicio">
          <img src="/brand/galoz-monograma.svg" alt="" className="size-10" />
          <span className="leading-none">
            <span className="block font-display text-2xl font-semibold tracking-wide text-selva">GALOZ</span>
            <span className="block text-[9px] font-semibold tracking-[0.3em] text-terracota uppercase">Plants Lab</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="rounded-full px-4 py-2 text-sm font-medium text-selva/80 transition-colors hover:bg-selva/5 hover:text-selva">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <motion.button
            key={rebote}
            animate={rebote ? { scale: [1, 1.15, 0.95, 1] } : {}}
            transition={{ duration: 0.45 }}
            onClick={() => setAbierto(true)}
            className="relative flex cursor-pointer items-center gap-2 rounded-full bg-selva px-4 py-2.5 text-sm font-semibold text-papel"
          >
            <Icono.bolsa className="size-4" />
            <span className="hidden sm:inline">Mi cotización</span>
            {piezas > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-terracota-claro px-1.5 text-xs font-bold text-selva">{piezas}</span>
            )}
          </motion.button>
          <button
            onClick={() => setMenu((v) => !v)}
            className="grid size-10 cursor-pointer place-items-center rounded-full border border-selva/20 text-selva lg:hidden"
            aria-label="Menú"
            aria-expanded={menu}
          >
            <span className="relative block h-3 w-4">
              <span className={cx("absolute inset-x-0 top-0 h-0.5 bg-current transition", menu && "top-1.5 rotate-45")} />
              <span className={cx("absolute inset-x-0 bottom-0 h-0.5 bg-current transition", menu && "bottom-1 -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-selva/10 bg-papel lg:hidden"
          >
            <div className="mx-auto flex max-w-6xl flex-col px-5 py-3">
              {NAV.map((n) => (
                <a key={n.id} href={`#${n.id}`} onClick={() => setMenu(false)} className="py-3 font-display text-2xl text-selva">
                  {n.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <motion.div style={{ scaleX: progreso }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-terracota" />
    </motion.header>
  );
}
