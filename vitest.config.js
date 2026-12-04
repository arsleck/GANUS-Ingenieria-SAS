import { defineConfig } from "vitest/config";

// Pruebas de la lógica del frontend (servicios). Usan jsdom para
// tener localStorage y eventos como en el navegador.
export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.js"],
    setupFiles: ["src/test/preparar.js"],
    restoreMocks: true,
  },
});
