/**
 * API de GANUS.
 *
 *   GET  /api/salud                 Estado del servicio y de la base de datos.
 *   POST /api/sync/enviar           Recibe los cambios de un dispositivo.
 *   GET  /api/sync/cambios?desde=   Cambios recibidos después del cursor.
 *   GET  /api/activos/buscar?clave= Activo por RFID, chapeta o código.
 *   GET  /api/resumen               Conteos, dispositivos y cumplimiento por finca.
 *
 * Si GANUS_API_KEY está definida, todas las rutas salvo /api/salud
 * exigen la cabecera "x-ganus-clave" con ese valor.
 */
import { timingSafeEqual } from "node:crypto";
import express from "express";

import {
  buscarActivoPorIdentificador,
  cambiosDesde,
  recibirCambios,
  resumen,
} from "./sync/sincronizar.js";

const igualesSeguro = (a, b) => {
  const [x, y] = [Buffer.from(String(a)), Buffer.from(String(b))];
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * `preparar` (opcional) se ejecuta una sola vez antes de atender la
 * primera petición de datos; en producción aplica el esquema, así
 * una versión nueva de la API nunca encuentra tablas desactualizadas.
 */
export function crearApp({ db, claveApi = process.env.GANUS_API_KEY, preparar = null } = {}) {
  const app = express();
  let lista = null;
  const esperarPreparacion = async (req, res, next) => {
    if (!preparar) return next();
    lista ||= Promise.resolve().then(preparar).catch((error) => {
      lista = null; // se reintenta en la siguiente petición
      throw error;
    });
    try {
      await lista;
      next();
    } catch (error) {
      next(error);
    }
  };
  app.disable("x-powered-by");
  // Las evidencias (fotos, audio) viajan dentro de los registros.
  app.use(express.json({ limit: "8mb" }));

  // La app web y el APK (origen https://localhost) consumen la API
  // desde otro origen.
  app.use((req, res, next) => {
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Headers", "Content-Type, x-ganus-clave");
    res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });

  app.get("/api/salud", async (req, res) => {
    try {
      const [fila] = await db.consultar("SELECT NOW() AS hora");
      res.json({ ok: true, servicio: "GANUS API", baseDeDatos: "conectada", hora: fila.hora, requiereClave: Boolean(claveApi) });
    } catch (error) {
      res.status(503).json({ ok: false, servicio: "GANUS API", baseDeDatos: "sin conexión", error: error.message });
    }
  });

  app.use("/api", esperarPreparacion);

  app.use("/api", (req, res, next) => {
    if (!claveApi || igualesSeguro(req.get("x-ganus-clave") ?? "", claveApi)) return next();
    res.status(401).json({ error: "Clave de dispositivo inválida." });
  });

  app.post("/api/sync/enviar", async (req, res, next) => {
    try {
      const { dispositivo, registros = [] } = req.body ?? {};
      const aplicados = await recibirCambios(db, dispositivo ?? {}, registros);
      res.json({ recibidos: aplicados.length, aplicados });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/sync/cambios", async (req, res, next) => {
    try {
      res.json(await cambiosDesde(db, req.query.desde, req.query.limite));
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/activos/buscar", async (req, res, next) => {
    try {
      const activo = await buscarActivoPorIdentificador(db, req.query.clave);
      if (!activo) return res.status(404).json({ error: "No hay un activo con esa clave." });
      res.json(activo);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/resumen", async (req, res, next) => {
    try {
      res.json(await resumen(db));
    } catch (error) {
      next(error);
    }
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "Ruta no encontrada." }));

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    const estado = error.estado ?? (error.type === "entity.too.large" ? 413 : 500);
    if (estado >= 500) console.error(error);
    res.status(estado).json({ error: estado >= 500 ? "Error interno del servidor." : error.message });
  });

  return app;
}
