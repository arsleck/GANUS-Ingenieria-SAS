/**
 * Servidor local de la API.  Uso: npm run api
 * Lee DATABASE_URL (y opcionalmente GANUS_API_KEY y PORT) de server/.env.
 */
import { conectarNeon } from "./db/conexion.js";
import { crearApp } from "./app.js";

const puerto = Number(process.env.PORT) || 3001;

try {
  const app = crearApp({ db: conectarNeon() });
  app.listen(puerto, () => console.log(`GANUS API escuchando en http://localhost:${puerto}/api/salud`));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
