import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Kicker, Titulo } from "./ui";

const PASOS = [
  { n: "1", t: "Arma tu cotización", d: "Elige plantas, etapa y cantidades. Por volumen te damos precio especial.", c: "#B3B794" },
  { n: "2", t: "Revisa tu zona", d: "Revisa en el mapa si llegamos a tu colonia, el costo de envío y los días de entrega.", c: "#D9A07F" },
  { n: "3", t: "Recibe tu cotización", d: "Tu solicitud llega con folio a nuestro WhatsApp. Te mandamos precios y, al aprobarla, el link de pago.", c: "#5F6447" },
];

export default function ComoPedir() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const linea = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });
  return (
    <section id="como" className="mx-auto max-w-6xl px-5 py-24">
      <Kicker>Cómo pedir</Kicker>
      <Titulo text="Tres pasos y *listo.*" className="mt-4 text-5xl leading-none sm:text-7xl" />
      <div ref={ref} className="relative mt-14">
        <div className="absolute top-0 bottom-0 left-6 w-0.5 bg-selva/10 md:left-1/2" />
        <motion.div style={{ scaleY: linea }} className="absolute top-0 bottom-0 left-6 w-0.5 origin-top bg-terracota md:left-1/2" />
        <div className="flex flex-col gap-12">
          {PASOS.map((p, i) => (
            <motion.div
              key={p.n}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              className="relative grid gap-6 pl-16 md:grid-cols-2 md:pl-0"
            >
              <span
                className="absolute top-0 left-0 grid size-12 place-items-center rounded-full font-display text-2xl font-bold text-selva md:left-1/2 md:-translate-x-1/2"
                style={{ background: p.c }}
              >
                {p.n}
              </span>
              <div className={`rounded-3xl border border-selva/10 bg-white/60 p-6 backdrop-blur ${i % 2 ? "md:col-start-2 md:ml-12" : "md:mr-12"}`}>
                <h3 className="font-display text-3xl font-semibold text-selva">{p.t}</h3>
                <p className="mt-2 text-musgo">{p.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
