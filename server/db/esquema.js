import { readFile } from "node:fs/promises";

import { sentenciasDeEsquema } from "./conexion.js";

/** Aplica esquema.sql sentencia por sentencia (es idempotente). */
export async function migrar(db) {
  const esquema = await readFile(new URL("./esquema.sql", import.meta.url), "utf8");
  for (const sentencia of sentenciasDeEsquema(esquema)) {
    await db.consultar(sentencia);
  }
}
