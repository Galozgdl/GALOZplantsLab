import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { useCarrito } from "../context/Carrito";
import { enviarPedido } from "../lib/pedido";
import { mxn, totales } from "../lib/precio";
import { SITIO } from "../config";
import { Boton, Icono } from "./ui";

const VACIO = { nombre: "", telefono: "", email: "", direccion: "", fecha: "", notas: "" };
const hoy = () => new Date().toISOString().slice(0, 10);

function Campo({ label, opcional, ...props }) {
  const Tag = props.as || "input";
  return (
    <label className="block">
      <span className="text-xs font-semibold tracking-[0.14em] text-selva uppercase">
        {label} {opcional && <span className="font-normal tracking-normal text-musgo normal-case">(opcional)</span>}
      </span>
      <Tag {...props} as={undefined} className="mt-1.5 w-full rounded-xl border border-selva/15 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-selva" />
    </label>
  );
}

export default function Checkout() {
  const { lineas, zona, checkout, setCheckout, vaciar } = useCarrito();
  const [datos, setDatos] = useState(VACIO);
  const [estado, setEstado] = useState({ enviando: false, error: null, listo: null });
  const t = totales(lineas, zona);
  const set = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }));

  const cerrar = () => {
    setCheckout(false);
    setEstado({ enviando: false, error: null, listo: null });
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(datos.email)) return setEstado((s) => ({ ...s, error: "Correo no válido" }));
    if (datos.telefono.replace(/\D/g, "").length < 10) return setEstado((s) => ({ ...s, error: "Escribe un teléfono de 10 dígitos" }));
    if (!SITIO.whatsapp) return setEstado((s) => ({ ...s, error: "Falta configurar el número de WhatsApp del negocio." }));
    setEstado({ enviando: true, error: null, listo: null });
    try {
      const r = await enviarPedido(datos, lineas, zona);
      setEstado({ enviando: false, error: null, listo: r });
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ["#273720", "#8B3A1F", "#B3B794", "#D9A07F"] });
      window.open(r.waUrl, "_blank", "noopener");
      vaciar();
      setDatos(VACIO);
    } catch (err) {
      setEstado({ enviando: false, error: err.message || "No se pudo enviar el pedido", listo: null });
    }
  };

  return (
    <AnimatePresence>
      {checkout && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-end bg-tinta/40 backdrop-blur-sm sm:place-items-center" onClick={cerrar}>
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-papel p-6 sm:rounded-3xl sm:p-8"
            role="dialog"
            aria-label="Enviar pedido"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-4xl font-semibold text-selva">{estado.listo ? "¡Pedido enviado!" : "Tus datos"}</h2>
              <button onClick={cerrar} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-selva/5" aria-label="Cerrar">
                <Icono.cerrar className="size-5" />
              </button>
            </div>

            {estado.listo ? (
              <div className="mt-4 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-selva text-papel">
                  <Icono.check className="size-8" />
                </span>
                {estado.listo.folio && <p className="mt-4 text-sm text-musgo">Folio <b className="text-selva">{estado.listo.folio}</b></p>}
                <p className="mt-2 text-musgo">Se abrió WhatsApp con tu pedido ya escrito. Si no se abrió, toca el botón.</p>
                <Boton as="a" href={estado.listo.waUrl} target="_blank" rel="noopener" className="mt-6">
                  <Icono.whatsapp className="size-4" /> Abrir WhatsApp
                </Boton>
              </div>
            ) : (
              <form onSubmit={enviar} className="mt-6 space-y-4">
                <Campo label="Nombre" required value={datos.nombre} onChange={set("nombre")} autoComplete="name" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Teléfono" required type="tel" value={datos.telefono} onChange={set("telefono")} autoComplete="tel" />
                  <Campo label="Correo" required type="email" value={datos.email} onChange={set("email")} autoComplete="email" />
                </div>
                <Campo label="Dirección" opcional value={datos.direccion} onChange={set("direccion")} autoComplete="street-address" />
                <Campo label="Fecha de entrega" opcional type="date" min={hoy()} value={datos.fecha} onChange={set("fecha")} />
                <Campo label="Notas" opcional as="textarea" rows={2} value={datos.notas} onChange={set("notas")} />

                <div className="rounded-2xl bg-papel-2 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-musgo">{lineas.reduce((s, l) => s + l.qty, 0)} plantas · {zona?.nombre}</span>
                    <span className="font-display text-2xl font-bold text-selva">{t.porDefinir ? "Por confirmar" : mxn(t.total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-musgo">
                    Al enviarlo se abre WhatsApp con tu pedido ya escrito y su folio. Te respondemos para confirmar disponibilidad, hora de entrega y forma de pago.
                  </p>
                </div>

                {estado.error && <p className="rounded-xl bg-terracota/10 px-3 py-2 text-sm text-terracota">{estado.error}</p>}
                <Boton type="submit" className="w-full" disabled={estado.enviando}>
                  <Icono.whatsapp className="size-4" /> {estado.enviando ? "Enviando…" : "Enviar por WhatsApp"}
                </Boton>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
