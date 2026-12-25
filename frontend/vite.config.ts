import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = {
    "/api": {
      target: env.BACKEND_URL || "http://localhost:8080",
      changeOrigin: true,
    },
    "/actuator": {
      target: env.BACKEND_URL || "http://localhost:8080",
      changeOrigin: true,
    },
  };
  return {
    plugins: [react()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
