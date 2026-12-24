import { useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { useCatalogo } from "../context/Catalogo";
import { useCarrito } from "../context/Carrito";
import { ETAPAS } from "../data/plantas";
import { esMayoreo, mxn, precioUnitario, textoPrecio, tienePrecio } from "../lib/precio";
import { waLink } from "../config";
import { textoInventario } from "../data/inventario";
import { claveIlustracion, urlFoto } from "../lib/fichas-catalogo.mjs";
import Ilustracion from "./Ilustracion";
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

function Fotos({ p, className }) {
  const slides = p.imagenes ?? [{ ruta: claveIlustracion, url: null }, ...(p.fotos || []).map((url) => ({ ruta: url, url }))];
  const [elegida, setElegida] = useState(null);
  const indice = slides.findIndex((f) => f.ruta === elegida);
  const i = indice < 0 ? 0 : indice;
  const actual = slides[i]?.url ?? null;
  return (
    <div className={cx("relative overflow-hidden", className)} style={{ background: p.fondo }}>
      <AnimatePresence initial={false} mode="popLayout">
        {actual === null ? (
          <motion.div
            key="ilustracion"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex items-end justify-center pt-4"
          >
            <span aria-hidden className="absolute top-1/2 left-1/2 size-[70%] -translate-1/2 rounded-full bg-papel/45" />
            <Ilustracion
              ilustracion={p.ilustracion}
              etapa={p.etapa}
              className="relative h-full w-auto transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:rotate-[-2deg]"
            />
          </motion.div>
        ) : (
          <motion.img
            key={slides[i].ruta}
            src={urlFoto(actual, import.meta.env.BASE_URL)}
            alt={`${p.nombre}, foto ${i}`}
            loading="lazy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </AnimatePresence>
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {slides.map((f, k) => (
            <button
              key={f.ruta}
              onClick={() => setElegida(f.ruta)}
              aria-label={f.ruta === claveIlustracion ? "Ver ilustración" : `Ver imagen ${k+1}`}
              aria-current={k === i ? "true" : undefined}
              className={cx("h-1.5 cursor-pointer rounded-full shadow transition-all", k === i ? "w-5 bg-selva" : "w-1.5 bg-selva/35")}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function Tarjeta({ p }) {
  const { items, setQty, agregar } = useCarrito();
  const { inventario } = useCatalogo();
  const qty = items[p.id] || 0;
  const mayoreo = esMayoreo(p, qty);
  const inv = textoInventario(inventario?.filter((f) => f.planta === p.planta && f.etapa === p.etapa));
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
        <Fotos p={p} className="aspect-[4/5]" />
        <span className="absolute top-3 left-3 rounded-full bg-selva/90 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-papel uppercase">
          {ETAPAS.find((e) => e.id === p.etapa)?.corto || p.etapa}
        </span>
        {inv && (
          <span
            className={cx(
              "absolute top-11 left-3 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase",
              inv.tono === "ok" ? "bg-papel text-selva" : inv.tono === "proceso" ? "bg-terracota-claro text-selva" : "bg-corteza/85 text-papel"
            )}
          >
            {inv.texto}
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
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className={cx("font-display leading-none font-bold text-selva", tienePrecio(p) ? "text-3xl" : "text-2xl")}>{textoPrecio(precioUnitario(p, qty || 1))}</p>
            {tienePrecio(p) && p.mayoreo_min > 0 && p.precio_mayoreo != null && p.precio_mayoreo < p.precio && (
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
  const [etapa, setEtapa] = useState("todas");
  const [q, setQ] = useState("");
  const busca = normal(q.trim());

  const tabs = [{ id: "todas", label: "Todas" }, ...ETAPAS.map((e) => ({ id: e.id, label: e.label }))];
  const etapaActual = ETAPAS.find((e) => e.id === etapa);

  const lista = useMemo(
    () =>
      productos.filter(
        (p) =>
          (etapa === "todas" || p.etapa === etapa) &&
          (!busca || normal(`${p.nombre} ${p.cientifico || ""}`).includes(busca))
      ),
    [productos, etapa, busca]
  );

  return (
    <section id="catalogo" className="relative py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Kicker>Catálogo</Kicker>
            <Titulo text="Elige tu planta *y su etapa*" className="mt-4 text-5xl leading-none sm:text-7xl" />
          </div>
          <p className="max-w-sm text-musgo">
            Cada planta se vende en tres etapas. Elige las que te interesan y te mandamos la cotización por WhatsApp.
          </p>
        </div>
      </div>

      <div id="lineas" className="sticky top-16 z-30 mt-10 border-y border-selva/10 bg-papel/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
          <LayoutGroup id="etapas">
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-selva/5 p-1 lg:w-fit">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setEtapa(t.id)}
                  className={cx(
                    "relative flex-1 shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                    etapa === t.id ? "text-papel" : "text-selva/70 hover:text-selva"
                  )}
                >
                  {etapa === t.id && (
                    <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-selva" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <label className="flex min-w-0 items-center gap-2 rounded-full border border-selva/15 bg-white/60 px-4 py-2 lg:w-64">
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

      <div className="mx-auto mt-10 max-w-6xl px-5">
        {etapaActual && <p className="mb-6 max-w-2xl text-musgo">{etapaActual.desc}</p>}
        {lista.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-selva/20 p-12 text-center text-musgo">
            No encontramos esa planta.{" "}
            <a className="font-semibold text-terracota underline" href={waLink(`Hola, ¿tienen ${q}?`)} target="_blank" rel="noopener">
              Pregúntanos por WhatsApp
            </a>
            , el laboratorio tiene más especies en proceso.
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
