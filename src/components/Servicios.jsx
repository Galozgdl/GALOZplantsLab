import { motion } from "motion/react";
import { waLink } from "../config";
import { Icono, Kicker, Titulo } from "./ui";

const SERVICIOS = [
  {
    t: "Mayoreo para viveros y tiendas",
    d: "Surte tu vivero, florería o tienda de decoración. El precio de mayoreo aplica solo desde el mínimo de cada planta.",
    precio: "Precio por pieza desde el mínimo",
    wa: "Hola, me interesa comprar plantas de mayoreo para mi negocio.",
    c: "#273720",
    c2: "#5F6447",
  },
  {
    t: "Diseño de espacios verdes",
    d: "Te ayudamos a elegir plantas para tu casa, oficina o local según la luz y el cuidado que puedas darles.",
    precio: "Cotiza por WhatsApp",
    wa: "Hola, quiero cotizar un diseño de espacio verde.",
    c: "#8B3A1F",
    c2: "#D9A07F",
  },
  {
    t: "Talleres de propagación",
    d: "Aprende a reproducir tus plantas en agua, musgo y sustrato. Grupos chicos, con material incluido.",
    precio: "Cupo limitado",
    wa: "Hola, quiero información de los talleres de propagación.",
    c: "#5F6447",
    c2: "#B3B794",
  },
  {
    t: "Regalos y eventos",
    d: "Plantas en maceta de barro con tarjeta para regalos, centros de mesa y recuerdos de eventos.",
    precio: "Pedidos desde 10 piezas",
    wa: "Hola, quiero cotizar plantas para un evento.",
    c: "#4D321A",
    c2: "#B69C74",
  },
];

export default function Servicios() {
  return (
    <section id="servicios" className="relative bg-selva py-24 text-papel">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Kicker claro>Servicios</Kicker>
            <Titulo text="Para tu casa *y tu negocio*" className="mt-4 text-5xl leading-none !text-papel sm:text-7xl" />
          </div>
          <p className="max-w-sm text-papel/70">Además del catálogo, te acompañamos para que tus plantas vivan bien.</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {SERVICIOS.map((s, i) => (
            <motion.article
              key={s.t}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (i % 2) * 0.1, duration: 0.6 }}
              className="flex flex-col overflow-hidden rounded-3xl bg-papel text-tinta"
            >
              <div className="h-40" style={{ background: `linear-gradient(135deg, ${s.c2}, ${s.c})` }} aria-hidden="true" />
              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-display text-3xl font-semibold text-selva">{s.t}</h3>
                <p className="mt-3 text-musgo">{s.d}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <span className="text-xs font-semibold tracking-[0.16em] text-terracota uppercase">{s.precio}</span>
                  <a
                    href={waLink(s.wa)}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-full bg-selva px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-papel uppercase hover:bg-selva-2"
                  >
                    <Icono.whatsapp className="size-4" /> Cotizar
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
