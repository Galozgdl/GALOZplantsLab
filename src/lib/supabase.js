import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sin variables de entorno el sitio usa los datos locales de src/data.
export const supabase = url && key ? createClient(url, key) : null;

// Configuración de inventario separada: no habilita pedidos ni cambia el catálogo comercial.
const inventarioUrl = import.meta.env.VITE_GALOZ_INVENTARIO_URL;
const inventarioKey = import.meta.env.VITE_GALOZ_INVENTARIO_PUBLIC_KEY;
export const supabaseInventario = inventarioUrl && inventarioKey?.startsWith("sb_publishable_")
  ? createClient(inventarioUrl, inventarioKey, {
      auth: { storageKey: "galoz-inventario-auth", flowType: "pkce" },
    })
  : null;
