/**
 * Crea o actualiza las tablas de GANUS en la base de datos.
 * Uso: npm run db:migrar   (lee DATABASE_URL de server/.env)
 */
import { conectarNeon } from "./conexion.js";
import { migrar } from "./esquema.js";

try {
  await migrar(conectarNeon());
  console.log("Esquema GANUS aplicado correctamente.");
} catch (error) {
  console.error("No se pudo aplicar el esquema:", error.message);
  process.exit(1);
}
