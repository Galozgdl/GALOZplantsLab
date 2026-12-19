import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useVelocity, useReducedMotion } from "motion/react";
import { PLANTAS_BASE, PLANTA_PRINCIPAL } from "../data/plantas";
import Ilustracion from "./Ilustracion";
import { Boton, Kicker } from "./ui";

const ir = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const principal = PLANTAS_BASE.find((p) => p.slug === PLANTA_PRINCIPAL) || PLANTAS_BASE[0];

const CAPITULOS = [
  {
    id: "que-cultivamos",
    kicker: "01 · Qué cultivamos",
    titulo: ["Plantas exóticas,", "bien cuidadas."],
    cuerpo: "Trabajamos cuatro especies. Las propagamos y aclimatamos en el laboratorio antes de que lleguen a tu casa.",
    lado: "izq",
    fondo: "#E2E4DC",
    items: ["Philodendron", "Monstera", "Alocasia", "Anthurium"],
    cta: { label: "Ver catálogo", to: "catalogo" },
    badges: [
      ["4", "especies"],
      ["Variegadas", "y de colección"],
    ],
  },
  {
    id: "lineas-hero",
    kicker: "02 · In vitro",
    titulo: ["Nacen en", "el laboratorio."],
    cuerpo: "Propagamos nuestras plantas por cultivo de tejidos, en campana de flujo laminar y medio estéril. Así salen plantas sanas, libres de plagas y fieles a su variegación.",
    lado: "der",
    fondo: "#E4E6D6",
    items: ["Cultivo de tejidos en medio estéril", "Libres de plagas y enfermedades", "Puedes comprarlas recién salidas del frasco"],
    cta: { label: "Ver plantas in vitro", to: "catalogo" },
    badges: [
      ["100%", "laboratorio"],
      ["Estéril", "campana de flujo"],
    ],
  },
  {
    id: "para-quien",
    kicker: "03 · Aclimatación",
    titulo: ["Del frasco", "a la maceta."],
    cuerpo: "Las pasamos a sustrato aireado y las aclimatamos poco a poco a la humedad de afuera. Es la etapa más delicada, y la hacemos nosotros.",
    lado: "izq",
    fondo: "#EFE0D4",
    items: ["Sustrato con perlita y corteza", "Humedad controlada día a día", "Se venden ya enraizadas y estables"],
    cta: { label: "Ver plántulas aclimatadas", to: "catalogo" },
    badges: [
      ["Raíz", "ya establecida"],
      ["Paso a paso", "humedad controlada"],
    ],
  },
  {
    id: "donde",
    kicker: "04 · Planta terminada",
    titulo: ["Lista para", "tu colección."],
    cuerpo: "Plantas desarrolladas con varias hojas y su variegación a la vista. Entregamos en la zona metropolitana de Guadalajara con su guía de cuidado.",
    lado: "der",
    fondo: "#E7E1D0",
    items: ["1 · Eliges tus plantas aquí", "2 · Revisas tu zona de entrega", "3 · Te cotizamos por WhatsApp"],
    cta: { label: "Ver zonas de entrega", to: "zonas" },
    badges: [
      ["GDL", "zona metropolitana"],
      ["WhatsApp", "pedido con folio"],
    ],
  },
];

// Puntos de la animación: portada, capítulo 1, 2, 3 y cierre (fracción del recorrido)
const STOPS = [0, 0.21, 0.42, 0.63, 0.84, 1];

function useEsEscritorio() {
  const [desk, setDesk] = useState(() => (typeof window === "undefined" ? true : window.matchMedia("(min-width: 900px)").matches));
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const f = () => setDesk(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return desk;
}

function Cargador({ listo }) {
  return (
    <AnimatePresence>
      {!listo && (
        <motion.div
          className="fixed inset-0 z-[95] grid place-items-center bg-selva text-papel"
          exit={{ y: "-100%" }}
          transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex flex-col items-center">
            <motion.img
              src={`${import.meta.env.BASE_URL}brand/galoz-monograma.svg`}
              alt=""
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="size-24"
            />
            <div className="mt-6 flex overflow-hidden font-display text-4xl tracking-[0.35em]">
              {"GALOZ".split("").map((l, i) => (
                <motion.span key={i} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.3 + i * 0.06, duration: 0.7, ease: "easeOut" }} className="inline-block">
                  {l}
                </motion.span>
              ))}
            </div>
            <div className="mt-6 h-px w-40 overflow-hidden bg-papel/15">
              <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.9 }} className="h-full w-full origin-left bg-terracota-claro" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Particulas({ progreso }) {
  const ps = useMemo(() => {
    let n = 7;
    const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 26 }, (_, i) => ({
      x: r() * 100,
      y: r() * 100,
      s: i % 3 === 0 ? 10 + r() * 10 : 3 + r() * 4,
      hoja: i % 3 === 0,
      v: 0.3 + r() * 1.3,
      rot: r() * 180,
      c: ["#5F6447", "#B3B794", "#D9A07F", "#273720"][i % 4],
    }));
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {ps.map((p, i) => (
        <Particula key={i} p={p} progreso={progreso} />
      ))}
    </div>
  );
}

function Particula({ p, progreso }) {
  const y = useTransform(progreso, [0, 1], ["0vh", `${-p.v * 120}vh`]);
  const rotate = useTransform(progreso, [0, 1], [p.rot, p.rot + p.v * 160]);
  const opacity = useTransform(progreso, [0.9, 1], [0.55, 0]);
  return (
    <motion.span
      style={{ left: `${p.x}%`, top: `${p.y + 20}%`, y, rotate, opacity }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 1.8 + (p.x % 10) * 0.03 }}
      className="absolute block"
    >
      {p.hoja ? (
        <svg width={p.s} height={p.s * 1.4} viewBox="0 0 10 14">
          <path d="M5 0 C 10 4, 9 10, 5 14 C 1 10, 0 4, 5 0 Z" fill={p.c} />
        </svg>
      ) : (
        <span className="block rounded-full" style={{ width: p.s, height: p.s, background: p.c }} />
      )}
    </motion.span>
  );
}

function Escenario({ progreso, crudo, desk }) {
  const reducido = useReducedMotion();
  const vw = (n) => `${n}vw`;
  const vh = (n) => `${n}vh`;
  const x = useTransform(progreso, STOPS, desk ? [25, 24, -24, 24, -24, 0].map(vw) : [0, 0, 0, 0, 0, 0].map(vw));
  const y = useTransform(progreso, STOPS, desk ? [6, 0, 2, 0, 2, 34].map(vh) : [27, -33, -33, -33, -33, 30].map(vh));
  const scale = useTransform(progreso, STOPS, desk ? [1, 0.92, 0.92, 0.92, 0.95, 0.42] : [0.46, 0.42, 0.4, 0.4, 0.42, 0.36]);
  const rotate = useTransform(progreso, STOPS, [-4, 8, -10, 8, -6, 0]);
  // Se oculta con el scroll real (sin resorte) para que no quede un fantasma sobre el catálogo
  const opacity = useTransform(crudo, [0, 0.9, 0.97], [1, 1, 0]);

  // Al hacer scroll rápido la planta se mece, como la paleta
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const meneo = useSpring(useTransform(vel, [-2000, 0, 2000], [-9, 0, 9], { clamp: true }), { stiffness: 120, damping: 14 });
  const giroY = useSpring(useTransform(vel, [-2000, 0, 2000], [25, 0, -25], { clamp: true }), { stiffness: 80, damping: 16 });

  // Cambia de etapa según el capítulo: terminada (portada y especies) → in vitro → aclimatada → terminada
  const opTerminada = useTransform(progreso, [0, 0.29, 0.35, 0.7, 0.76, 1], [1, 1, 0, 0, 1, 1]);
  const opVitro = useTransform(progreso, [0.29, 0.35, 0.49, 0.55], [0, 1, 1, 0]);
  const opAclimatada = useTransform(progreso, [0.49, 0.55, 0.7, 0.76], [0, 1, 1, 0]);

  return (
    <motion.div style={{ opacity }} className="pointer-events-none fixed inset-0 z-20 grid place-items-center">
      <motion.div style={{ x, y, scale, rotate }} className="relative aspect-[4/5] h-[62vh] max-h-[660px] min-h-[340px]">
        <motion.div
          initial={reducido ? false : { y: "-120vh", rotate: -25 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ delay: 1.7, type: "spring", stiffness: 60, damping: 11 }}
          className="size-full"
        >
          <motion.div
            animate={reducido ? {} : { y: [0, -14, 0], rotate: [0, 1.5, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
            className="size-full"
          >
            <motion.div style={{ rotate: meneo, rotateY: giroY, transformPerspective: 900 }} className="relative size-full">
              <motion.div style={{ opacity: opTerminada }} className="absolute inset-0">
                <Ilustracion ilustracion={principal.ilustracion} etapa="terminada" className="size-full" />
              </motion.div>
              <motion.div style={{ opacity: opVitro }} className="absolute inset-0">
                <Ilustracion ilustracion={principal.ilustracion} etapa="in-vitro" className="size-full" />
              </motion.div>
              <motion.div style={{ opacity: opAclimatada }} className="absolute inset-0">
                <Ilustracion ilustracion={principal.ilustracion} etapa="aclimatada" className="size-full" />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function Capitulo({ c }) {
  const der = c.lado === "der";
  return (
    <section id={c.id} className="capitulo relative flex min-h-[100svh] items-end pb-16 md:items-center md:pb-0">
      <div className={`mx-auto grid w-full max-w-6xl gap-10 px-5 md:grid-cols-2`}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.4 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`relative z-40 rounded-3xl bg-papel/75 p-6 backdrop-blur md:bg-transparent md:p-0 md:backdrop-blur-none ${der ? "md:col-start-2" : ""}`}
        >
          <Kicker>{c.kicker}</Kicker>
          <h2 className="mt-4 font-display text-5xl leading-[0.95] font-semibold text-selva sm:text-7xl">
            {c.titulo[0]}
            <br />
            <em className="text-terracota">{c.titulo[1]}</em>
          </h2>
          <p className="mt-6 max-w-md text-lg text-musgo">{c.cuerpo}</p>
          <ul className="mt-6 flex flex-col gap-2">
            {c.items.map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm font-medium text-selva">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-selva text-[10px] text-papel">✓</span>
                {t}
              </li>
            ))}
          </ul>
          <Boton variante="selva" className="pointer-events-auto mt-8" onClick={() => ir(c.cta.to)}>
            {c.cta.label}
          </Boton>
        </motion.div>
        <div className={`relative hidden md:block ${der ? "md:col-start-1 md:row-start-1" : ""}`}>
          {c.badges.map(([a, b], k) => (
            <motion.div
              key={a}
              initial={{ opacity: 0, y: 60 + k * 30, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ amount: 0.6 }}
              transition={{ delay: 0.2 + k * 0.15, duration: 0.7 }}
              className={`absolute z-40 rounded-2xl border border-selva/10 bg-papel/85 px-5 py-3 shadow-[0_20px_40px_-25px_rgb(39_55_32/.6)] backdrop-blur ${
                k === 0 ? "top-[18%] right-[6%]" : "bottom-[16%] left-[4%]"
              }`}
            >
              <p className="font-display text-3xl leading-none font-bold text-selva">{a}</p>
              <p className="text-xs font-semibold tracking-[0.14em] text-terracota uppercase">{b}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Historia() {
  const track = useRef(null);
  const desk = useEsEscritorio();
  const reducido = useReducedMotion();
  const [listo, setListo] = useState(!!reducido);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const progreso = useSpring(scrollYProgress, { stiffness: 90, damping: 22, mass: 0.6 });
  const fondo = useTransform(progreso, STOPS, ["#F3EEE7", "#E2E4DC", "#E4E6D6", "#EFE0D4", "#E7E1D0", "#F3EEE7"]);
  const palabraY = useTransform(scrollYProgress, [0, 0.16], ["0%", "-20%"]);
  const palabraOp = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  useEffect(() => {
    if (reducido) return;
    const t = setTimeout(() => setListo(true), 1600);
    return () => clearTimeout(t);
  }, [reducido]);

  return (
    <div ref={track} className="relative">
      <Cargador listo={listo} />
      <Escenario progreso={progreso} crudo={scrollYProgress} desk={desk} />
      <Particulas progreso={progreso} />
      <motion.div style={{ backgroundColor: fondo }} className="absolute inset-0 -z-10" />

      <section id="top" className="relative flex min-h-[100svh] items-start px-5 pt-24 md:items-center md:pt-16">
        <motion.div
          style={{ y: palabraY, opacity: palabraOp }}
          className="relative z-40 mx-auto flex w-full max-w-6xl flex-col items-center text-center md:items-start md:text-left"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={listo ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-[10px] font-semibold tracking-[0.3em] text-terracota uppercase sm:text-xs"
          >
            Laboratorio de cultivo in vitro · Guadalajara
          </motion.p>
          {/* Logo oficial, sin alterar */}
          <motion.img
            src={`${import.meta.env.BASE_URL}brand/galoz-logo-oficial.png`}
            alt="GALOZ Plants Lab"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={listo ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            style={{ maskImage: "radial-gradient(ellipse 72% 78% at center, #000 62%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 72% 78% at center, #000 62%, transparent 100%)" }}
            className="mt-3 w-[min(100%,560px)] mix-blend-multiply md:-ml-6 md:w-[min(50vw,640px)]"
          />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={listo ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.9 }}
            className="mt-2 max-w-sm font-display text-2xl text-selva italic md:text-3xl"
          >
            Plantas exóticas, del frasco a tu casa.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={listo ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 1.1 }}
            className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start"
          >
            <Boton onClick={() => ir("catalogo")}>Cotiza tus plantas</Boton>
            <Boton variante="borde" className="bg-papel/60" onClick={() => ir("zonas")}>
              Zonas de entrega
            </Boton>
          </motion.div>
        </motion.div>
      </section>

      {CAPITULOS.map((c) => (
        <Capitulo key={c.id} c={c} />
      ))}

      <section id="cierre" className="relative flex h-[70svh] flex-col items-center justify-start px-5 pt-[8vh] text-center">
        <Kicker>Tu turno</Kicker>
        <h2 className="relative z-40 mt-4 font-display text-6xl leading-[0.9] font-semibold text-selva sm:text-8xl">
          Pide tu <em className="text-terracota">cotización.</em>
        </h2>
        <Boton className="relative z-40 mt-8" onClick={() => ir("catalogo")}>
          Ver catálogo
        </Boton>
      </section>
    </div>
  );
}
