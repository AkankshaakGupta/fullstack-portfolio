import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  preview: {
    headers: {
      "Content-Security-Policy": "frame-ancestors 'none'",
    },
  },

  server: {
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },

  optimizeDeps: {
    include: ["@portfolio/contracts"],
  },

  build: {
    commonjsOptions: {
      include: [/node_modules/, /shared[\\/]dist[\\/]/],
    },
  },
});
