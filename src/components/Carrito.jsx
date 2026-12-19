import { motion, AnimatePresence } from "motion/react";
import { useCarrito } from "../context/Carrito";
import { useCatalogo } from "../context/Catalogo";
import { esMayoreo, importe, mxn, precioUnitario, textoPrecio, totales } from "../lib/precio";
import { impedimentoCotizacion } from "../lib/revisar-cotizacion.js";
import { ETAPAS } from "../data/plantas";
import Ilustracion from "./Ilustracion";
import { Boton, Icono, cx } from "./ui";

export function BotonFlotante() {
  const { lineas, zona, abierto, setAbierto, piezas } = useCarrito();
  const t = totales(lineas, zona);
  return (
    <AnimatePresence>
      {piezas > 0 && !abierto && (
        <motion.button
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          onClick={() => setAbierto(true)}
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 cursor-pointer items-center gap-4 rounded-full bg-selva py-2.5 pr-2.5 pl-5 text-papel shadow-[0_20px_40px_-12px_rgb(39_55_32/.7)]"
        >
          <span className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
            <Icono.bolsa className="size-4 text-terracota-claro" /> {piezas} {piezas === 1 ? "planta" : "plantas"}
          </span>
          <span className="rounded-full bg-terracota-claro px-4 py-2 font-display text-xl font-bold whitespace-nowrap text-selva">{t.porDefinir ? "Cotizar" : mxn(t.total)}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export default function Carrito() {
  const { lineas, setQty, zona, setZonaId, abierto, setAbierto, abrirCheckout, vaciar } = useCarrito();
  const { zonas } = useCatalogo();
  const t = totales(lineas, zona);
  const ir = (id) => {
    setAbierto(false);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 250);
  };

  return (
    <AnimatePresence>
      {abierto && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAbierto(false)}
            className="fixed inset-0 z-[70] bg-tinta/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col bg-papel shadow-2xl"
            role="dialog"
            aria-label="Mi cotización"
          >
            <div className="flex items-center justify-between border-b border-selva/10 px-6 py-5">
              <h2 className="font-display text-3xl font-semibold text-selva">Mi cotización</h2>
              <button onClick={() => setAbierto(false)} className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-selva/5" aria-label="Cerrar">
                <Icono.cerrar className="size-5" />
              </button>
            </div>

            {lineas.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <img src={`${import.meta.env.BASE_URL}brand/galoz-monograma.svg`} alt="" className="size-20 opacity-70" />
                <p className="font-display text-2xl text-selva">Tu pedido está vacío</p>
                <p className="text-musgo">Agrega unas plantas para empezar.</p>
                <Boton className="mt-3" onClick={() => ir("catalogo")}>
                  Ver catálogo
                </Boton>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-selva/10 overflow-y-auto px-6">
                  {lineas.map(({ p, qty }) => (
                    <li key={p.id} className="flex gap-4 py-4">
                      <div className="grid size-20 shrink-0 place-items-end overflow-hidden rounded-2xl" style={{ background: p.fondo }}>
                        <Ilustracion ilustracion={p.ilustracion} etapa={p.etapa} sombra={false} className="h-full w-auto" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-tight text-selva">{p.nombre}</p>
                        <p className="text-[11px] font-semibold tracking-[0.14em] text-terracota uppercase">{ETAPAS.find((e) => e.id === p.etapa)?.label}</p>
                        <p className={cx("text-xs", esMayoreo(p, qty) ? "font-semibold text-terracota" : "text-musgo")}>
                          {textoPrecio(precioUnitario(p, qty))}{precioUnitario(p, qty) !== null && " c/u"}{esMayoreo(p, qty) && " · mayoreo"}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-selva/15">
                            <button onClick={() => setQty(p.id, qty - 1)} className="grid size-8 cursor-pointer place-items-center" aria-label="Quitar uno">
                              <Icono.menos className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-bold">{qty}</span>
                            <button onClick={() => setQty(p.id, qty + 1)} className="grid size-8 cursor-pointer place-items-center" aria-label="Agregar uno">
                              <Icono.mas className="size-3.5" />
                            </button>
                          </div>
                          <span className="font-display text-xl font-bold text-selva">{importe(p, qty) === null ? "—" : mxn(importe(p, qty))}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                  <li className="py-3">
                    <button onClick={vaciar} className="cursor-pointer text-xs font-semibold text-musgo underline">
                      Vaciar pedido
                    </button>
                  </li>
                </ul>

                <div className="border-t border-selva/10 px-6 py-5">
                  <label className="text-xs font-semibold tracking-[0.16em] text-selva uppercase">Zona de entrega</label>
                  <select
                    value={zona?.id || ""}
                    onChange={(e) => setZonaId(e.target.value || null)}
                    className="mt-2 w-full rounded-xl border border-selva/15 bg-white/70 px-3 py-2.5 text-sm outline-none"
                  >
                    <option value="">Elige tu zona</option>
                    {zonas.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.nombre} · {z.envio ? mxn(z.envio) : "envío gratis"}
                      </option>
                    ))}
                  </select>
                  <dl className="mt-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-musgo">Subtotal</dt>
                      <dd>{t.porDefinir && !t.subtotal ? "—" : mxn(t.subtotal)}</dd>
                    </div>
                    {t.ahorro > 0 && (
                      <div className="flex justify-between text-terracota">
                        <dt>Ahorro por mayoreo</dt>
                        <dd>-{mxn(t.ahorro)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-musgo">Envío</dt>
                      <dd>{t.porDefinir ? "A cotizar" : zona ? (zona.envio ? mxn(zona.envio) : "Gratis") : "—"}</dd>
                    </div>
                    <div className="flex justify-between pt-2 font-display text-2xl font-bold text-selva">
                      <dt>Total</dt>
                      <dd>{t.porDefinir ? "A cotizar" : mxn(t.total)}</dd>
                    </div>
                  </dl>
                  {t.porDefinir > 0 && (
                    <p className="mt-2 rounded-xl bg-salvia/30 px-3 py-2 text-xs text-selva">
                      Te mandamos la cotización con precios, envío y disponibilidad por WhatsApp.
                    </p>
                  )}
                  {zona && t.faltaMinimo > 0 && (
                    <p className="mt-2 rounded-xl bg-terracota/10 px-3 py-2 text-xs text-terracota">
                      El mínimo para {zona.nombre} es {mxn(zona.minimo)}. Te faltan {mxn(t.faltaMinimo)}.
                    </p>
                  )}
                  <Boton
                    className="mt-4 w-full"
                    disabled={Boolean(impedimentoCotizacion(lineas, zona))}
                    onClick={abrirCheckout}
                  >
                    Continuar
                  </Boton>
                  {!zona && (
                    <button onClick={() => ir("zonas")} className="mt-2 w-full cursor-pointer text-center text-xs font-semibold text-musgo underline">
                      ¿No sabes tu zona? Revísala en el mapa
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
