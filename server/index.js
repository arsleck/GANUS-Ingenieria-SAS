/**
 * Servidor local de la API.
 *
 *   npm run api         Usa Neon (DATABASE_URL en server/.env).
 *   npm run api:local   Usa un PostgreSQL embebido (PGlite) guardado
 *                       en server/.datos: sirve para demos y pruebas
 *                       sin cuenta en la nube.
 *
 * Variables opcionales: GANUS_API_KEY y PORT.
 */
import { conectarNeon } from "./db/conexion.js";
import { migrar } from "./db/esquema.js";
import { crearApp } from "./app.js";

const puerto = Number(process.env.PORT) || 3001;
const local = process.argv.includes("--local");

async function conectarLocal() {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(new URL("./.datos", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
  const db = { consultar: async (texto, parametros = []) => (await pg.query(texto, parametros)).rows };
  await migrar(db);
  return db;
}

try {
  const db = local ? await conectarLocal() : conectarNeon();
  crearApp({ db, preparar: local ? null : () => migrar(db) }).listen(puerto, () => {
    console.log(`GANUS API (${local ? "PostgreSQL local" : "Neon"}) en http://localhost:${puerto}/api/salud`);
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
