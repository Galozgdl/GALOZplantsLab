import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Kicker, Titulo, Icono, cx } from "./ui";

const PREGUNTAS = [
  {
    q: "¿Cómo se paga?",
    a: "Pago electrónico con Clip o Mercado Pago. Eliges la opción al hacer tu pedido y te mandamos el link de pago por WhatsApp cuando confirmamos disponibilidad y total. No pedimos datos de tarjeta en este sitio.",
  },
  {
    q: "¿Qué es una planta in vitro?",
    a: "Es una planta que nació por cultivo de tejidos dentro de un frasco con medio estéril. Sale sana, sin plagas y con la misma genética que la planta madre, por eso conserva su variegación.",
  },
  {
    q: "¿Qué etapa me conviene?",
    a: "In vitro si ya sabes aclimatar y quieres el mejor precio. Plántula aclimatada si quieres algo chico pero ya estable en sustrato. Planta terminada si la quieres lista para lucir.",
  },
  {
    q: "¿Cómo llegan las plantas?",
    a: "Viajan en caja, protegidas y con la humedad que necesita su etapa. Cada planta lleva su guía de cuidado. Al llegar, déjala unos días en luz indirecta para que se adapte.",
  },
  {
    q: "¿Las plantas exóticas son difíciles de cuidar?",
    a: "Algunas sí piden más humedad o luz. En cada planta te decimos el nivel de cuidado, y si tienes dudas después de la compra nos puedes escribir.",
  },
  {
    q: "¿Venden para viveros o reventa?",
    a: "Sí. El precio de mayoreo aplica automáticamente desde el mínimo de cada planta, y para volumen recurrente armamos precio especial.",
  },
];

export default function Faq() {
  const [abierta, setAbierta] = useState(0);
  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-10 px-5 py-24 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <Kicker>Preguntas frecuentes</Kicker>
        <Titulo text="Lo que siempre nos *preguntan*" className="mt-4 text-5xl leading-none sm:text-6xl" />
      </div>
      <div className="flex flex-col divide-y divide-selva/10 border-y border-selva/10">
        {PREGUNTAS.map((p, i) => (
          <div key={p.q}>
            <button
              onClick={() => setAbierta(abierta === i ? -1 : i)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
              aria-expanded={abierta === i}
            >
              <span className="font-display text-2xl font-semibold text-selva">{p.q}</span>
              <Icono.mas className={cx("size-5 shrink-0 text-terracota transition-transform", abierta === i && "rotate-45")} />
            </button>
            <AnimatePresence initial={false}>
              {abierta === i && (
                <motion.p
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden pr-10 text-musgo"
                >
                  <span className="block pb-5">{p.a}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
