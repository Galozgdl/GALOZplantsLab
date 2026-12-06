import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sin variables de entorno el sitio usa los datos locales de src/data.
export const supabase = url && key ? createClient(url, key) : null;
