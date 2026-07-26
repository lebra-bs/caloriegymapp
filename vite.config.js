import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/off": {
        target: "https://world.openfoodfacts.net",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/off/, ""),
      },
      "/api/usda": {
        target: "https://api.nal.usda.gov",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/usda/, ""),
      },
    },
  },
});
