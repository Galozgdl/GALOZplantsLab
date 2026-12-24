import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { ETAPAS } from "../data/plantas";
import { useCatalogo } from "../context/Catalogo";
import { urlFoto } from "../lib/fichas-catalogo.mjs";
import { Icono, Kicker, Titulo, cx } from "./ui";

export default function Galeria() {
  const [etapa, setEtapa] = useState("todas");
  const [planta, setPlanta] = useState("todas");
  const [abierta, setAbierta] = useState(null);

  const { productos, estadoFotos } = useCatalogo();
  const FOTOS = useMemo(() => productos.flatMap((p) => (p.imagenes ?? (p.fotos ?? []).map(url => ({ ruta: url, url }))).filter(f => f.url).map((f) => ({
    id: JSON.stringify([p.id, f.ruta]), src: urlFoto(f.url, import.meta.env.BASE_URL), planta:p.planta, nombre:p.nombre, etapa:p.etapa,
    etapaLabel: ETAPAS.find((e) => e.id === p.etapa)?.label ?? p.etapa,
  }))), [productos]);
  const conFotos = useMemo(() => [...new Map(FOTOS.map((f) => [f.planta, {slug:f.planta,nombre:f.nombre}])).values()], [FOTOS]);

  const lista = useMemo(
    () => FOTOS.filter((f) => (etapa === "todas" || f.etapa === etapa) && (planta === "todas" || f.planta === planta)),
    [etapa, planta, FOTOS]
  );

  const indice = lista.findIndex((f) => f.id === abierta);
  const foto = indice >= 0 ? lista[indice] : null;
  const avanzar = (paso) => setAbierta((id) => {
    const i = lista.findIndex((f) => f.id === id);
    return i < 0 ? null : lista[(i + paso + lista.length) % lista.length].id;
  });
  useEffect(() => {
    if (abierta === null) return;
    if (indice < 0) { setAbierta(null); return; }
    const tecla = (e) => {
      if (e.key === "Escape") setAbierta(null);
      if (e.key === "ArrowRight") avanzar(1);
      if (e.key === "ArrowLeft") avanzar(-1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abierta, indice, lista]);

  const pestañas = [{ id: "todas", label: "Todas" }, ...ETAPAS.map((e) => ({ id: e.id, label: e.label }))];

  return (
    <section id="galeria" className="relative bg-papel-2 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <Kicker>Galería del laboratorio</Kicker>
            <Titulo text="Fotos reales *del proceso*" className="mt-4 text-5xl leading-none sm:text-7xl" />
          </div>
          <p className="text-musgo">
            Así se ven nuestras plantas en cada etapa: en la campana de flujo, recién salidas del frasco, aclimatándose en maceta y ya terminadas. Sin filtros de catálogo.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <LayoutGroup id="galeria-etapas">
            <div className="flex gap-1 overflow-x-auto rounded-full bg-papel p-1">
              {pestañas.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setEtapa(t.id)}
                  className={cx("relative shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium", etapa === t.id ? "text-papel" : "text-selva/80")}
                >
                  {etapa === t.id && <motion.span layoutId="galeria-pill" className="absolute inset-0 rounded-full bg-selva" />}
                  <span className="relative">{t.label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
          <label className="flex items-center gap-2 text-sm text-musgo">
            Planta
            <select
              value={planta}
              onChange={(e) => setPlanta(e.target.value)}
              className="cursor-pointer rounded-full border border-selva/15 bg-papel px-4 py-2 text-sm text-selva outline-none focus:border-selva"
            >
              <option value="todas">Todas ({FOTOS.length} fotos)</option>
              {conFotos.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>

        <motion.div layout className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {lista.map((f, i) => (
              <motion.button
                layout
                key={f.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                onClick={() => setAbierta(f.id)}
                className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-2xl bg-papel"
              >
                <img src={f.src} alt={`${f.nombre}, ${f.etapaLabel}`} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-tinta/90 via-tinta/50 to-transparent p-3 pt-12 text-left">
                  <span className="block text-[10px] font-semibold tracking-[0.16em] text-terracota-claro uppercase">{f.etapaLabel}</span>
                  <span className="block text-sm leading-tight font-semibold text-papel">{f.nombre}</span>
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
        {!lista.length && <p role="status" className="mt-10 text-center text-musgo">{
          estadoFotos === "cargando" ? "Cargando fotos del catálogo…"
          : estadoFotos === "error" ? "No pudimos cargar las fotos. El catálogo sigue disponible."
          : "Aún no hay fotos de esta planta en esta etapa."
        }</p>}
      </div>

      <AnimatePresence>
        {foto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-tinta/90 p-4 backdrop-blur"
            onClick={() => setAbierta(null)}
            role="dialog"
            aria-label="Foto ampliada"
          >
            <button onClick={() => setAbierta(null)} className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full bg-papel/10 text-papel" aria-label="Cerrar">
              <Icono.cerrar className="size-5" />
            </button>
            <motion.img
              key={foto.id}
              src={foto.src}
              alt={`${foto.nombre}, ${foto.etapaLabel}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-h-[78svh] max-w-full rounded-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-4 flex items-center gap-4 text-papel" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => avanzar(-1)} className="grid size-11 cursor-pointer place-items-center rounded-full bg-papel/10 text-xl" aria-label="Foto anterior">
                ‹
              </button>
              <div className="text-center">
                <p className="font-display text-2xl">{foto.nombre}</p>
                <p className="text-xs tracking-[0.16em] text-terracota-claro uppercase">
                  {foto.etapaLabel} · {indice + 1} de {lista.length}
                </p>
              </div>
              <button onClick={() => avanzar(1)} className="grid size-11 cursor-pointer place-items-center rounded-full bg-papel/10 text-xl" aria-label="Foto siguiente">
                ›
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
