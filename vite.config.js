import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base so the same build works on any static host and inside the
  // Capacitor WebView (the app uses HashRouter, so routes never hit the server).
  base: "./",
  plugins: [react()],
});
