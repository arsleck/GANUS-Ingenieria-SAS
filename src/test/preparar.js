import { afterEach } from "vitest";

// Cada prueba empieza con el almacenamiento del dispositivo vacío.
afterEach(() => {
  localStorage.clear();
});
