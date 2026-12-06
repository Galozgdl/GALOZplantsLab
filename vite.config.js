import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/leaflet") || id.includes("react-leaflet")) return "map";
          if (id.includes("@supabase")) return "supabase";
          if (id.includes("node_modules/motion") || id.includes("framer-motion") || id.includes("node_modules/react")) return "motion";
        },
      },
    },
  },
});
