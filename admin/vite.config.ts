import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: import.meta.dirname,
  publicDir: "../public", // rasm va shrift sayt bilan bitta
  build: { outDir: "../dist-admin", emptyOutDir: true, target: ["es2020", "safari14", "chrome80"] },
  server: { port: 5174 },
  plugins: [react()],
});
