/**
 * Conexión a PostgreSQL en Neon mediante su driver HTTP, que no
 * necesita conexiones abiertas y funciona igual en un servidor
 * Node que en funciones serverless.
 *
 * Toda la API usa una única función: consultar(texto, parametros)
 * que devuelve las filas. Así las pruebas pueden usar otra base
 * Postgres (en memoria) con la misma interfaz.
 */
import { neon } from "@neondatabase/serverless";

export function conectarNeon(url = process.env.DATABASE_URL) {
  if (!url) {
    throw new Error("Falta DATABASE_URL: copie server/.env.example a server/.env y pegue la cadena de conexión de Neon.");
  }
  const sql = neon(url);
  return {
    consultar: (texto, parametros = []) => sql.query(texto, parametros),
  };
}

/** Divide el archivo de esquema en sentencias ejecutables una a una. */
export function sentenciasDeEsquema(sqlTexto) {
  return sqlTexto
    .split("\n")
    .filter((linea) => !linea.trim().startsWith("--"))
    .join("\n")
    .split(/;\s*(?:\n|$)/)
    .map((sentencia) => sentencia.trim())
    .filter(Boolean);
}
