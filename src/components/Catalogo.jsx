import { useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { useCatalogo } from "../context/Catalogo";
import { useCarrito } from "../context/Carrito";
import { LINEAS } from "../data/plantas";
import { esMayoreo, mxn, precioUnitario } from "../lib/precio";
import { waLink } from "../config";
import PlantaArte from "./PlantaArte";
import { Icono, Kicker, Titulo, cx } from "./ui";

const normal = (s = "") => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Cantidad({ qty, onChange, className }) {
  return (
    <div className={cx("flex items-center rounded-full bg-selva text-papel", className)}>
      <button onClick={() => onChange(qty - 1)} className="grid size-9 cursor-pointer place-items-center" aria-label="Quitar uno">
        <Icono.menos className="size-4" />
      </button>
      <input
        value={qty}
        inputMode="numeric"
        onChange={(e) => onChange(parseInt(e.target.value.replace(/\D/g, "") || "0", 10))}
        className="w-8 bg-transparent text-center text-sm font-bold outline-none"
        aria-label="Cantidad"
      />
      <button onClick={() => onChange(qty + 1)} className="grid size-9 cursor-pointer place-items-center" aria-label="Agregar uno">
        <Icono.mas className="size-4" />
      </button>
    </div>
  );
}

export function Tarjeta({ p }) {
  const { items, setQty, agregar } = useCarrito();
  const qty = items[p.id] || 0;
  const mayoreo = esMayoreo(p, qty);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-selva/10 bg-white/60 shadow-[0_20px_40px_-30px_rgb(39_55_32/.6)]"
    >
      <div className="relative">
        <PlantaArte planta={p} className="aspect-[4/3] transition-transform duration-500 group-hover:scale-[1.03]" />
        {p.etiqueta && (
          <span className="absolute top-3 left-3 rounded-full bg-papel/90 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-terracota uppercase">
            {p.etiqueta}
          </span>
        )}
        <AnimatePresence>
          {qty > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-3 right-3 rounded-full bg-selva px-3 py-1 text-xs font-bold text-papel"
            >
              {qty} en tu pedido
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl leading-tight font-semibold text-selva">{p.nombre}</h3>
        {p.cientifico && <p className="font-display text-lg text-corteza italic">{p.cientifico}</p>}
        <p className="mt-2 text-sm text-musgo">{p.desc}</p>
        {(p.luz || p.riego) && (
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-musgo">
            {p.luz && (
              <div className="rounded-xl bg-papel-2/70 px-3 py-2">
                <dt className="font-semibold tracking-[0.14em] text-selva uppercase">Luz</dt>
                <dd>{p.luz}</dd>
              </div>
            )}
            {p.riego && (
              <div className="rounded-xl bg-papel-2/70 px-3 py-2">
                <dt className="font-semibold tracking-[0.14em] text-selva uppercase">Riego</dt>
                <dd>{p.riego}</dd>
              </div>
            )}
          </dl>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-display text-3xl leading-none font-bold text-selva">{mxn(precioUnitario(p, qty || 1))}</p>
            {p.mayoreo_min > 0 && p.precio_mayoreo < p.precio && (
              <p className={cx("mt-1 text-[11px]", mayoreo ? "font-semibold text-terracota" : "text-musgo")}>
                {mayoreo ? "🌿 ¡Precio mayoreo!" : `${mxn(p.precio_mayoreo)} desde ${p.mayoreo_min} pzs`}
              </p>
            )}
          </div>
          {qty > 0 ? (
            <Cantidad qty={qty} onChange={(n) => setQty(p.id, n)} />
          ) : (
            <button
              onClick={() => agregar(p.id)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-terracota px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-papel uppercase transition-colors hover:bg-corteza"
            >
              <Icono.mas className="size-4" /> Agregar
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Catalogo() {
  const { productos } = useCatalogo();
  const [linea, setLinea] = useState("aroides");
  const [sub, setSub] = useState("todas");
  const [q, setQ] = useState("");

  const lineaActual = LINEAS.find((l) => l.id === linea);
  const busca = normal(q.trim());

  const lista = useMemo(() => {
    if (busca) return productos.filter((p) => normal(`${p.nombre} ${p.cientifico || ""} ${p.desc}`).includes(busca));
    return productos.filter((p) => p.linea === linea && (sub === "todas" || p.sub === sub));
  }, [productos, linea, sub, busca]);

  const subs = lineaActual?.subs.filter((s) => productos.some((p) => p.linea === linea && p.sub === s)) || [];

  return (
    <section id="catalogo" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Kicker>Catálogo</Kicker>
            <Titulo text="Elige tus *plantas*" className="mt-4 text-5xl leading-none sm:text-7xl" />
          </div>
          <p className="max-w-sm text-musgo">
            Precio por pieza, con precio de mayoreo para viveros y tiendas. Arma tu pedido planta por planta y te lo confirmamos por WhatsApp.
          </p>
        </div>
      </div>

      <div id="lineas" className="sticky top-16 z-30 mt-10 border-y border-selva/10 bg-papel/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
          <LayoutGroup id="lineas">
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-selva/5 p-1 lg:w-fit">
              {LINEAS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setLinea(l.id);
                    setSub("todas");
                    setQ("");
                  }}
                  className={cx(
                    "relative flex-1 shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                    linea === l.id && !busca ? "text-papel" : "text-selva/70 hover:text-selva"
                  )}
                >
                  {linea === l.id && !busca && (
                    <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-selva" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                  )}
                  <span className="relative">{l.label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            {subs.length > 0 && !busca && (
              <div className="no-scrollbar flex gap-1 overflow-x-auto">
                {["todas", ...subs].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSub(s)}
                    className={cx(
                      "shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                      sub === s ? "border-terracota bg-terracota text-papel" : "border-selva/15 text-selva/70 hover:border-selva/40"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <label className="flex min-w-0 items-center gap-2 rounded-full border border-selva/15 bg-white/60 px-4 py-2 sm:flex-1 lg:w-60 lg:flex-none">
              <Icono.buscar className="size-4 shrink-0 text-musgo" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar planta…"
                className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-musgo/70"
              />
              {q && (
                <button onClick={() => setQ("")} aria-label="Borrar búsqueda" className="cursor-pointer text-musgo">
                  <Icono.cerrar className="size-4" />
                </button>
              )}
            </label>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-6xl px-5">
        {lista.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-selva/20 p-12 text-center text-musgo">
            No encontramos esa planta.{" "}
            <a className="font-semibold text-terracota underline" href={waLink(`Hola, ¿tienen ${q}?`)} target="_blank" rel="noopener">
              Pregúntanos por WhatsApp
            </a>
            , a veces llegan plantas de temporada.
          </div>
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {lista.map((p) => (
                <Tarjeta key={p.id} p={p} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
