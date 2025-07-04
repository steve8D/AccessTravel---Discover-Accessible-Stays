/// <reference types="@vitest/browser/matchers" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import externalizeSourceDependencies from "@blockquote/rollup-plugin-externalize-source-dependencies";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr({
      // svgr options: https://react-svgr.com/docs/options/
      svgrOptions: {
        exportType: "default",
        ref: true,
        svgo: false,
        titleProp: true,
      },
      include: "**/*.svg",
    }),
    externalizeSourceDependencies([
      /* @web/test-runner-commands needs to establish a web-socket
       * connection. It expects a file to be served from the
       * @web/dev-server. So it should be ignored by Vite */
      "/__web-dev-server__web-socket.js",
    ]),
  ],
  server: {
    host: true,
    port: 3000,
    proxy: {
      "/api": {
        target: "http://server:8080", // this works inside Docker container
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/api"),
      },
    },
  },
  test: {
    include: ["tests/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    browser: {
      enabled: true,
      provider: "playwright",
      instances: [{ browser: "chromium" }],
    },
    setupFiles: ["tests/vitest.setup.ts"],
  },
});
