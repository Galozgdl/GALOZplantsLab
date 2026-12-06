import { lazy, Suspense, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useCatalogo } from "../context/Catalogo";
import { useCarrito } from "../context/Carrito";
import { zonaDe } from "../lib/geo";
import { mxn } from "../lib/precio";
import { waLink } from "../config";
import { Icono, Kicker, Titulo } from "./ui";

const ZonasMapa = lazy(() => import("./ZonasMapa"));

export default function Zonas() {
  const { zonas } = useCatalogo();
  const { setZonaId } = useCarrito();
  const [punto, setPunto] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const zona = punto ? zonaDe(punto, zonas) : null;

  const elegir = (p) => {
    setPunto(p);
    const z = zonaDe(p, zonas);
    if (z) setZonaId(z.id);
  };

  const miUbicacion = () => {
    if (!navigator.geolocation) return;
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBuscando(false);
        elegir([pos.coords.latitude, pos.coords.longitude]);
      },
      () => setBuscando(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <section id="zonas" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Kicker>Zonas de entrega</Kicker>
            <Titulo text="¿Llegamos a *tu colonia?*" className="mt-4 text-5xl leading-none sm:text-7xl" />
          </div>
          <p className="max-w-sm text-musgo">
            Toca el mapa donde quieres tu pedido o usa tu ubicación. Te decimos la zona, el envío y los días al instante.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative h-[420px] overflow-hidden rounded-3xl border border-selva/10 lg:h-[520px]">
            <Suspense fallback={<div className="grid h-full place-items-center bg-papel-2 text-musgo">Cargando mapa…</div>}>
              <ZonasMapa zonas={zonas} punto={punto} zona={zona} onPick={elegir} />
            </Suspense>
            <button
              onClick={miUbicacion}
              className="absolute right-4 bottom-4 z-[500] flex cursor-pointer items-center gap-2 rounded-full bg-selva px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-papel uppercase shadow-lg"
            >
              <Icono.ubicacion className="size-4" /> {buscando ? "Buscando…" : "Usar mi ubicación"}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <AnimatePresence mode="wait">
              {punto && (
                <motion.div
                  key={zona?.id || "fuera"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`rounded-3xl p-6 ${zona ? "bg-selva text-papel" : "bg-terracota/10 text-terracota"}`}
                >
                  {zona ? (
                    <>
                      <p className="text-xs font-semibold tracking-[0.2em] text-terracota-claro uppercase">¡Sí llegamos! · {zona.nombre}</p>
                      <p className="mt-2 font-display text-3xl">
                        Envío {zona.envio ? mxn(zona.envio) : "gratis"} · {zona.dias}
                      </p>
                      <p className="mt-1 text-sm text-papel/70">Pedido mínimo {mxn(zona.minimo)}. Ya la dejamos elegida en tu pedido.</p>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-3xl">Aún no llegamos ahí</p>
                      <a href={waLink("Hola, ¿pueden entregar en mi zona?")} target="_blank" rel="noopener" className="mt-2 inline-block text-sm font-semibold underline">
                        Escríbenos, a veces hacemos entregas especiales →
                      </a>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <ul className="flex flex-col gap-2">
              {zonas.map((z) => (
                <li
                  key={z.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors ${
                    zona?.id === z.id ? "border-selva bg-white/70" : "border-selva/10 bg-white/40"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="size-3 rounded-full" style={{ background: z.color }} />
                    <span>
                      <span className="block font-semibold text-selva">{z.nombre}</span>
                      <span className="block text-xs text-musgo">{z.dias}</span>
                    </span>
                  </span>
                  <span className="text-right text-sm">
                    <span className="block font-semibold text-selva">{z.envio ? mxn(z.envio) : "Envío gratis"}</span>
                    <span className="block text-xs text-musgo">mín. {mxn(z.minimo)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
