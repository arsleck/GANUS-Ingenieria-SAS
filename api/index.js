/**
 * Entrada para el despliegue serverless (Vercel): todas las rutas
 * /api/* llegan aquí y las atiende la misma app de Express.
 */
import { conectarNeon } from "../server/db/conexion.js";
import { crearApp } from "../server/app.js";

export default crearApp({ db: conectarNeon() });
