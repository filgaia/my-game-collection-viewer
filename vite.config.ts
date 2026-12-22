/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import devApi from "./devApi";

export default defineConfig({
  base: "/my-game-collection-viewer/",
  plugins: [
    react(),
    devApi(),
    VitePWA({
      manifest: false, // public/manifest.json uses URLs relative to the Pages subdirectory
      injectRegister: "script-defer",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico}", "favicon.svg", "manifest.json", "images/*icon.png", "images/logo*.png", "api/snapshot/*.json"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: "index.html",
      },
    }),
  ],
  server: { port: 3000, open: true },
  build: { outDir: "build" },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
  },
});

