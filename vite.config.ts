import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En Vercel el sitio vive en la raíz ("/"). GitHub Pages lo publica bajo /atiende/
// (el workflow define VITE_BASE=/atiende/).
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
});
