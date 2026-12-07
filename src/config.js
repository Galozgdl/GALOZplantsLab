// Datos generales del negocio. Cambia aquí teléfonos, horario y ciudad.
export const SITIO = {
  nombre: "GALOZ",
  sufijo: "Plants Lab",
  lema: "Laboratorio de cultivo in vitro de plantas raras en Guadalajara, Jalisco. Del frasco a tu casa.",
  ciudad: "Guadalajara, Jal.",
  // PENDIENTE: poner el número real en VITE_WHATSAPP (.env) o aquí.
  whatsapp: (import.meta.env.VITE_WHATSAPP || "").replace(/\D/g, ""),
  horario: "Lun a Sáb · 10:00 a 19:00",
  telefonos: [
    // PENDIENTE: teléfonos reales
    // { label: "Pedidos", numero: "33 0000 0000" },
  ],
  redes: {
    // instagram: "https://instagram.com/...",
  },
};

export const waLink = (texto) =>
  `https://wa.me/${SITIO.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
