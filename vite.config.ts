import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isPreview }) => ({
  plugins: [react()],
  build: { outDir: "dist" },
  // dev = SPA fallback for client routing; preview = serve prerendered HTML per route
  appType: isPreview ? "mpa" : "spa",
}));
