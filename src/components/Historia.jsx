import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { SITIO } from "../config";
import { Boton, Kicker } from "./ui";

const ir = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Hojas de color que flotan alrededor del logo (en lugar de fotos).
const HOJAS = [
  { x: "8%", y: "22%", s: 90, r: -24, c: "#273720", c2: "#5F6447" },
  { x: "84%", y: "18%", s: 70, r: 32, c: "#8B3A1F", c2: "#D9A07F" },
  { x: "8%", y: "86%", s: 60, r: 18, c: "#B3B794", c2: "#5F6447" },
  { x: "80%", y: "70%", s: 100, r: -12, c: "#4D321A", c2: "#B69C74" },
  { x: "92%", y: "94%", s: 46, r: 60, c: "#5F6447", c2: "#B3B794" },
];

function Hoja({ h, i, progreso }) {
  const y = useTransform(progreso, [0, 1], [0, (i % 2 ? -1 : 1) * 160]);
  return (
    <motion.svg
      viewBox="0 0 100 100"
      style={{ left: h.x, top: h.y, width: h.s, height: h.s, rotate: h.r, y }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 + i * 0.12, duration: 0.8 }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`h${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={h.c2} />
          <stop offset="1" stopColor={h.c} />
        </linearGradient>
      </defs>
      <path d="M50 6 C 82 26, 86 64, 50 94 C 14 64, 18 26, 50 6 Z" fill={`url(#h${i})`} />
      <path d="M50 20 L50 90" stroke={h.c2} strokeWidth="1.5" opacity=".6" />
    </motion.svg>
  );
}

const CAPITULOS = [
  {
    id: "lineas-hero",
    kicker: "01 · In vitro",
    titulo: ["Nacen en", "el laboratorio."],
    cuerpo: "Propagamos aroides raras por cultivo de tejidos, en campana de flujo laminar y medio estéril. Así salen plantas sanas, libres de plagas y fieles a su variegación.",
    fondo: "#E4E6D6",
    items: [
      ["Cultivo de tejidos en medio estéril", "✓"],
      ["Libres de plagas y enfermedades", "✓"],
      ["Puedes comprarlas recién salidas del frasco", "✓"],
    ],
    cta: { label: "Ver plantas in vitro", to: "catalogo" },
  },
  {
    id: "para-quien",
    kicker: "02 · Aclimatación",
    titulo: ["Del frasco", "a la maceta."],
    cuerpo: "Las pasamos a sustrato aireado y las aclimatamos poco a poco a la humedad de afuera. Es la etapa más delicada, y la hacemos nosotros.",
    fondo: "#EFE0D4",
    items: [
      ["Sustrato con perlita y corteza", "✓"],
      ["Humedad controlada día a día", "✓"],
      ["Se venden ya enraizadas y estables", "✓"],
    ],
    cta: { label: "Ver plántulas aclimatadas", to: "catalogo" },
  },
  {
    id: "donde",
    kicker: "03 · Planta terminada",
    titulo: ["Lista para", "tu colección."],
    cuerpo: "Plantas desarrolladas con varias hojas y su variegación a la vista. Entregamos en la zona metropolitana de Guadalajara con su guía de cuidado.",
    fondo: "#E7E1D0",
    items: [
      ["1 · Armas tu pedido aquí", "→"],
      ["2 · Revisas tu zona de entrega", "→"],
      ["3 · Te confirmamos por WhatsApp", "✓"],
    ],
    cta: { label: "Ver zonas de entrega", to: "zonas" },
  },
];

export default function Historia() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const escala = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const opacidad = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div>
      <section id="top" ref={ref} className="relative flex h-[100svh] min-h-[640px] flex-col items-center justify-center overflow-hidden px-5">
        {HOJAS.map((h, i) => (
          <Hoja key={i} h={h} i={i} progreso={scrollYProgress} />
        ))}
        <motion.div style={{ scale: escala, opacity: opacidad }} className="relative z-10 flex flex-col items-center text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 text-[10px] font-semibold tracking-[0.3em] text-terracota uppercase sm:text-xs"
          >
            Laboratorio de plantas raras · {SITIO.ciudad}
          </motion.p>
          <motion.img
            src="/brand/galoz-logo-oficial-recorte.png"
            alt="GALOZ Plants Lab"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="w-[min(78vw,420px)] mix-blend-multiply"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 max-w-md font-display text-2xl text-selva italic sm:text-3xl"
          >
            Plantas raras, del frasco a tu casa.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-8 flex flex-wrap justify-center gap-3">
            <Boton onClick={() => ir("catalogo")}>Arma tu pedido</Boton>
            <Boton variante="borde" onClick={() => ir("zonas")}>Zonas de entrega</Boton>
          </motion.div>
        </motion.div>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-6 text-[10px] font-semibold tracking-[0.3em] text-musgo uppercase"
        >
          Desliza ↓
        </motion.div>
      </section>

      {CAPITULOS.map((c, i) => (
        <section key={c.id} id={c.id} className="relative overflow-hidden py-24" style={{ background: c.fondo }}>
          <div className={`mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7 }}>
              <Kicker>{c.kicker}</Kicker>
              <h2 className="mt-4 font-display text-5xl leading-[0.95] font-semibold text-selva sm:text-7xl">
                {c.titulo[0]}
                <br />
                <em className="text-terracota">{c.titulo[1]}</em>
              </h2>
              <p className="mt-6 max-w-md text-lg text-musgo">{c.cuerpo}</p>
              <Boton variante="selva" className="mt-8" onClick={() => ir(c.cta.to)}>
                {c.cta.label}
              </Boton>
            </motion.div>
            <motion.ul
              initial="o"
              whileInView="v"
              viewport={{ once: true, margin: "-80px" }}
              variants={{ v: { transition: { staggerChildren: 0.12 } } }}
              className="flex flex-col gap-3"
            >
              {c.items.map(([t, m]) => (
                <motion.li
                  key={t}
                  variants={{ o: { opacity: 0, x: 30 }, v: { opacity: 1, x: 0 } }}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-selva/10 bg-papel/70 px-6 py-5 backdrop-blur"
                >
                  <span className="font-medium text-selva">{t}</span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-selva text-sm text-papel">{m}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </section>
      ))}

      <section id="cierre" className="relative flex h-[60svh] flex-col items-center justify-center px-5 text-center">
        <Kicker>Tu turno</Kicker>
        <h2 className="mt-4 font-display text-6xl leading-[0.9] font-semibold text-selva sm:text-8xl">
          Arma tu <em className="text-terracota">pedido.</em>
        </h2>
        <Boton className="mt-8" onClick={() => ir("catalogo")}>
          Ver catálogo
        </Boton>
      </section>
    </div>
  );
}
