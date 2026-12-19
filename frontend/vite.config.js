//  Configuration for the build tool that compiles and bundles the React code for the browser.

import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = {
    "/api": { target: env.API_PROXY_TARGET || "http://localhost:4000" },
  };
  return {
    plugins: [react()],
    server: {
      port: 3000,
      proxy,
    },
    preview: { proxy },
  };
});
