import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";
import { useCarrito } from "../context/Carrito";
import { revisarCotizacion } from "../lib/revisar-cotizacion.js";
import { enviarPedido } from "../lib/pedido";
import { mxn, totales } from "../lib/precio";
import { SITIO } from "../config";
import { Boton, Icono } from "./ui";

const VACIO = { nombre: "", telefono: "", email: "", direccion: "", fecha: "", notas: "", pago: "" };
const hoy = () => new Date().toISOString().slice(0, 10);

function Campo({ label, error, ...props }) {
  const Tag = props.as || "input";
  return (
    <label className="block">
      <span className="text-xs font-semibold tracking-[0.14em] text-selva uppercase">
        {label} <span className="text-terracota">*</span>
      </span>
      <Tag
        {...props}
        as={undefined}
        required
        aria-invalid={!!error}
        className={`mt-1.5 w-full rounded-xl border bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-selva ${error ? "border-terracota" : "border-selva/15"}`}
      />
      {error && <span className="mt-1 block text-xs text-terracota">{error}</span>}
    </label>
  );
}

// Todos los campos son obligatorios
function validar(d) {
  const e = {};
  if (d.nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo";
  if (d.telefono.replace(/\D/g, "").length !== 10) e.telefono = "Escribe un teléfono de 10 dígitos";
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Escribe un correo válido";
  if (d.direccion.trim().length < 8) e.direccion = "Escribe calle, número y colonia";
  if (!d.fecha) e.fecha = "Elige una fecha de entrega";
  else if (d.fecha < hoy()) e.fecha = "La fecha no puede ser anterior a hoy";
  if (d.notas.trim().length < 3) e.notas = "Agrega referencias para encontrar tu domicilio";
  if (!d.pago) e.pago = "Elige cómo vas a pagar";
  return e;
}

export default function Checkout() {
  const { lineas, zona, checkout, setCheckout, setAbierto, firmaRevisada, vaciar } = useCarrito();
  const [datos, setDatos] = useState(VACIO);
  const [estado, setEstado] = useState({ enviando: false, error: null, listo: null });
  const [errores, setErrores] = useState({});
  const t = totales(lineas, zona);
  const bloqueo = revisarCotizacion(lineas, zona, firmaRevisada);
  const avisoCarrito = {
    "sin-plantas": "Ya no hay plantas en tu cotización.",
    "sin-zona": "Vuelve a elegir tu zona de entrega.",
    "debajo-del-minimo": zona ? `Tu cotización ya no alcanza el mínimo de ${mxn(zona.minimo)} para ${zona.nombre}.` : "",
    cambio: "Tu cotización cambió. Revisa las plantas, precios y envío antes de continuar.",
  }[bloqueo];
  const set = (k) => (e) => {
    setDatos((d) => ({ ...d, [k]: e.target.value }));
    setErrores((x) => ({ ...x, [k]: undefined }));
    setEstado((s) => (s.error ? { ...s, error: null } : s));
  };

  const cerrar = () => {
    setCheckout(false);
    setEstado({ enviando: false, error: null, listo: null });
    setErrores({});
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (bloqueo || estado.enviando) return;
    const errs = validar(datos);
    setErrores(errs);
    if (Object.keys(errs).length) return setEstado((s) => ({ ...s, error: "Completa todos los campos marcados con * para enviar tu pedido." }));
    if (!SITIO.whatsapp) return setEstado((s) => ({ ...s, error: "Falta configurar el número de WhatsApp del negocio." }));
    setEstado({ enviando: true, error: null, listo: null });
    try {
      const r = await enviarPedido(datos, lineas, zona);
      r.pago = SITIO.pagos.find((p) => p.id === datos.pago);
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
              <h2 className="font-display text-4xl font-semibold text-selva">{estado.listo ? "¡Solicitud enviada!" : "Tus datos"}</h2>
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
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Boton as="a" href={estado.listo.waUrl} target="_blank" rel="noopener">
                    <Icono.whatsapp className="size-4" /> Abrir WhatsApp
                  </Boton>
                  {estado.listo.pago?.link && (
                    <Boton as="a" variante="selva" href={estado.listo.pago.link} target="_blank" rel="noopener">
                      <Icono.tarjeta className="size-4" /> Pagar con {estado.listo.pago.label}
                    </Boton>
                  )}
                </div>
                <p className="mt-4 text-xs text-musgo">Pago con {estado.listo.pago?.label}. Te mandamos el link de pago por WhatsApp cuando apruebes la cotización.</p>
              </div>
            ) : (
              <form onSubmit={enviar} noValidate className="mt-6 space-y-4">
                <p className="text-xs text-musgo">Todos los campos son obligatorios.</p>
                <Campo label="Nombre completo" value={datos.nombre} onChange={set("nombre")} autoComplete="name" error={errores.nombre} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Teléfono (WhatsApp)" type="tel" inputMode="numeric" placeholder="10 dígitos" value={datos.telefono} onChange={set("telefono")} autoComplete="tel" error={errores.telefono} />
                  <Campo label="Correo" type="email" value={datos.email} onChange={set("email")} autoComplete="email" error={errores.email} />
                </div>
                <Campo label="Dirección de entrega" placeholder="Calle, número, colonia y municipio" value={datos.direccion} onChange={set("direccion")} autoComplete="street-address" error={errores.direccion} />
                <Campo label="Fecha de entrega" type="date" min={hoy()} value={datos.fecha} onChange={set("fecha")} error={errores.fecha} />
                <Campo label="Referencias para la entrega" as="textarea" rows={2} placeholder="Entre calles, color de la casa, horario en que te encontramos" value={datos.notas} onChange={set("notas")} error={errores.notas} />

                <fieldset>
                  <legend className="text-xs font-semibold tracking-[0.14em] text-selva uppercase">
                    Forma de pago <span className="text-terracota">*</span>
                  </legend>
                  <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                    {SITIO.pagos.map((p) => (
                      <label
                        key={p.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border bg-white/70 p-3 text-sm ${datos.pago === p.id ? "border-selva ring-1 ring-selva" : errores.pago ? "border-terracota" : "border-selva/15"}`}
                      >
                        <input type="radio" name="pago" value={p.id} checked={datos.pago === p.id} onChange={set("pago")} className="mt-1 accent-selva" />
                        <span>
                          <span className="flex items-center gap-1.5 font-semibold text-selva">
                            <Icono.tarjeta className="size-4" /> {p.label}
                          </span>
                          <span className="block text-xs text-musgo">{p.desc}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {errores.pago && <span className="mt-1 block text-xs text-terracota">{errores.pago}</span>}
                </fieldset>

                <div className="rounded-2xl bg-papel-2 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-musgo">{lineas.reduce((s, l) => s + l.qty, 0)} plantas · {zona?.nombre}</span>
                    <span className="font-display text-2xl font-bold text-selva">{t.porDefinir ? "A cotizar" : mxn(t.total)}</span>
                  </div>
                  <p className="mt-1 text-xs text-musgo">
                    Al enviarlo se abre WhatsApp con tu pedido ya escrito. Te mandamos la cotización y, cuando la apruebes, el link de pago de la opción que elegiste.
                  </p>
                </div>

                {estado.error && <p className="rounded-xl bg-terracota/10 px-3 py-2 text-sm text-terracota">{estado.error}</p>}
                {bloqueo && <div className="rounded-xl bg-terracota/10 p-3">
                  <p role="alert" className="text-sm text-terracota">{avisoCarrito} Tus datos se conservarán.</p>
                  <Boton type="button" variante="borde" className="mt-2" onClick={() => { cerrar(); setAbierto(true); }}>
                    Revisar cotización
                  </Boton>
                </div>}
                <Boton type="submit" className="w-full" disabled={estado.enviando || Boolean(bloqueo)}>
                  <Icono.whatsapp className="size-4" /> {estado.enviando ? "Enviando…" : "Pedir cotización por WhatsApp"}
                </Boton>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
