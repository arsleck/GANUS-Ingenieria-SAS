/**
 * Entrada para el despliegue serverless (Vercel): todas las rutas
 * /api/* llegan aquí y las atiende la misma app de Express.
 */
import { conectarNeon } from "../server/db/conexion.js";
import { migrar } from "../server/db/esquema.js";
import { crearApp } from "../server/app.js";

const db = conectarNeon();

// El esquema es idempotente: cada instancia lo aplica una vez al
// recibir su primera petición.
export default crearApp({ db, preparar: () => migrar(db) });
