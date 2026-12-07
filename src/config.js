// Datos generales del negocio. Cambia aquí teléfonos, horario y ciudad.
export const SITIO = {
  nombre: "GALOZ",
  sufijo: "Plants Lab",
  lema: "Laboratorio de cultivo in vitro de plantas exóticas en Guadalajara, Jalisco. Del frasco a tu casa.",
  ciudad: "Guadalajara, Jal.",
  // WhatsApp de pedidos: +52 33 1039 5341 (se puede cambiar con VITE_WHATSAPP en .env)
  whatsapp: (import.meta.env.VITE_WHATSAPP || "523310395341").replace(/\D/g, ""),
  whatsappTexto: "33 1039 5341",
  horario: "Lun a Sáb · 10:00 a 19:00",
  telefonos: [{ label: "Pedidos (WhatsApp)", numero: "33 1039 5341" }],
  redes: {
    instagram: "https://www.instagram.com/galozplantslab",
    facebook: "https://www.facebook.com/share/1A26UwQwxy/",
  },
  // Pago electrónico. Si tienes un link de cobro fijo de Clip o de Mercado Pago, ponlo aquí y aparecerá un botón.
  // Si se quedan vacíos, el link de pago se manda por WhatsApp al confirmar el pedido.
  pagos: [
    { id: "clip", label: "Clip", desc: "Tarjeta de crédito o débito con link de pago Clip", link: "" },
    { id: "mercado-pago", label: "Mercado Pago", desc: "Tarjeta, saldo de Mercado Pago u OXXO con link de pago", link: "" },
  ],
};

export const waLink = (texto) =>
  `https://wa.me/${SITIO.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
