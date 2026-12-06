import { SITIO, waLink } from "../config";
import { NAV } from "./Header";
import { Icono } from "./ui";

export default function Footer() {
  return (
    <footer className="bg-selva pt-20 pb-28 text-papel">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <img src="/brand/galoz-monograma.svg" alt="" className="size-16" />
          <p className="mt-4 font-display text-4xl font-semibold">GALOZ</p>
          <p className="text-[10px] font-semibold tracking-[0.3em] text-terracota-claro uppercase">Plants Lab</p>
          <p className="mt-4 max-w-sm text-papel/70">{SITIO.lema}</p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-terracota-claro uppercase">Explora</p>
          <ul className="mt-4 flex flex-col gap-2">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="text-papel/80 hover:text-papel">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-terracota-claro uppercase">Contacto</p>
          <p className="mt-4 text-papel/80">{SITIO.ciudad}</p>
          <p className="text-papel/80">{SITIO.horario}</p>
          {SITIO.telefonos.map((t) => (
            <p key={t.numero} className="text-papel/80">
              {t.label}: {t.numero}
            </p>
          ))}
          <a href={waLink("Hola GALOZ 🌿")} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-full bg-papel px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-selva uppercase">
            <Icono.whatsapp className="size-4" /> WhatsApp
          </a>
        </div>
      </div>
      <p className="mx-auto mt-16 max-w-6xl px-5 text-xs text-papel/50">© {new Date().getFullYear()} GALOZ Plants Lab · {SITIO.ciudad}</p>
    </footer>
  );
}
