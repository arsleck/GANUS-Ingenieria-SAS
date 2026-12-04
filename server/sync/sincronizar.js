/**
 * Lógica de sincronización entre dispositivos.
 *
 * Envío: cada dispositivo manda los registros que cambió o eliminó
 * desde la última vez, con la hora en que se editaron. Por registro
 * gana la versión más reciente (fecha_actualizacion), salvo en las
 * colecciones con una regla de fusión propia (tareas: se suman las
 * capturas). Las eliminaciones se guardan como marca.
 *
 * Descarga: cada dispositivo pide lo recibido por el servidor
 * después de su cursor, por páginas ordenadas por fecha_recepcion.
 */
import { COLECCIONES, identificadoresDe } from "./colecciones.js";

export const LIMITE_PAGINA = 300;

const coleccion = (nombre) => {
  const config = COLECCIONES[nombre];
  if (!config) throw Object.assign(new Error(`Colección desconocida: ${nombre}`), { estado: 400 });
  return config;
};

export async function registrarDispositivo(db, { id, nombre = null, usuario = null }) {
  if (!id) throw Object.assign(new Error("Falta el identificador del dispositivo."), { estado: 400 });
  await db.consultar(
    `INSERT INTO ganus.dispositivo (dispositivo_id, nombre, usuario, ultima_sincronizacion)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (dispositivo_id) DO UPDATE
       SET nombre = EXCLUDED.nombre, usuario = EXCLUDED.usuario, ultima_sincronizacion = NOW()`,
    [String(id), nombre, usuario],
  );
}

/**
 * Condición y parámetros que ubican un registro en su tabla. Los
 * catálogos comparten tabla y se distinguen por "coleccion".
 */
const ubicacion = (config, clave) => (config.discriminador
  ? { donde: `${config.id} = $1 AND coleccion = $2`, parametros: [clave, config.discriminador] }
  : { donde: `${config.id} = $1`, parametros: [clave] });

/**
 * Guarda un registro (o su eliminación) y devuelve la versión que
 * quedó en el servidor. Gana la versión con la fecha de edición más
 * reciente; una eliminación también es una versión.
 */
async function guardarRegistro(db, dispositivoId, { coleccion: nombre, id, actualizado, datos, eliminado = false }) {
  const config = coleccion(nombre);
  if (id === undefined || id === null || (!eliminado && (!datos || typeof datos !== "object"))) {
    throw Object.assign(new Error(`Registro inválido en ${nombre}.`), { estado: 400 });
  }
  if (!eliminado) config.validar?.(datos);
  const clave = String(id);
  const fechaEntrante = new Date(actualizado);
  if (Number.isNaN(fechaEntrante.getTime())) throw Object.assign(new Error(`Fecha inválida en ${nombre}/${clave}.`), { estado: 400 });

  const { donde, parametros } = ubicacion(config, clave);
  const [existente] = await db.consultar(
    `SELECT datos, fecha_actualizacion, eliminado FROM ganus.${config.tabla} WHERE ${donde}`,
    parametros,
  );

  const entranteGana = !existente || fechaEntrante >= new Date(existente.fecha_actualizacion);
  let final;
  let quedaEliminado;
  if (!entranteGana) {
    // Gana lo que ya estaba; las tareas igual suman las capturas que
    // traiga la versión entrante.
    quedaEliminado = existente.eliminado;
    final = config.fusionar && !eliminado && !existente.eliminado ? config.fusionar(existente.datos, datos, false) : existente.datos;
  } else if (eliminado) {
    quedaEliminado = true;
    final = existente?.datos ?? {};
  } else {
    quedaEliminado = false;
    // Las colecciones con regla de fusión la aplican siempre, también
    // al primer guardado, para dejar el registro consistente.
    const anterior = existente && !existente.eliminado ? existente.datos : datos;
    final = config.fusionar ? config.fusionar(anterior, datos, true) : datos;
  }
  // Si la versión entrante perdió y no aportó nada, no se reescribe:
  // así los demás dispositivos no vuelven a descargar el registro.
  if (!entranteGana && JSON.stringify(final) === JSON.stringify(existente.datos)) {
    return existente.eliminado ? { coleccion: nombre, id: clave, eliminado: true } : { coleccion: nombre, id: clave, datos: existente.datos };
  }
  const fechaFinal = entranteGana ? fechaEntrante : new Date(existente.fecha_actualizacion);

  const columnas = { ...config.columnas(final), eliminado: quedaEliminado };
  if (config.discriminador) columnas.coleccion = config.discriminador;
  const nombres = Object.keys(columnas);
  const valores = Object.values(columnas);
  const marcadores = nombres.map((_, i) => `$${i + 5}`);
  const conflicto = config.discriminador ? `coleccion, ${config.id}` : config.id;
  await db.consultar(
    `INSERT INTO ganus.${config.tabla}
       (${config.id}, datos, fecha_actualizacion, dispositivo_id, fecha_recepcion, ${nombres.join(", ")})
     VALUES ($1, $2::jsonb, $3::timestamptz, $4, clock_timestamp(), ${marcadores.join(", ")})
     ON CONFLICT (${conflicto}) DO UPDATE SET
       datos = EXCLUDED.datos,
       fecha_actualizacion = EXCLUDED.fecha_actualizacion,
       dispositivo_id = EXCLUDED.dispositivo_id,
       fecha_recepcion = clock_timestamp(),
       ${nombres.filter((c) => c !== "coleccion").map((columna) => `${columna} = EXCLUDED.${columna}`).join(",\n       ")}`,
    [clave, JSON.stringify(final), fechaFinal.toISOString(), dispositivoId, ...valores],
  );

  if (nombre === "activos") await actualizarIdentificadores(db, clave, quedaEliminado ? {} : final);
  return quedaEliminado ? { coleccion: nombre, id: clave, eliminado: true } : { coleccion: nombre, id: clave, datos: final };
}

async function actualizarIdentificadores(db, activoId, activo) {
  await db.consultar("DELETE FROM ganus.identificador_activo WHERE activo_id = $1", [activoId]);
  for (const { tipo, valor } of identificadoresDe(activo)) {
    await db.consultar(
      `INSERT INTO ganus.identificador_activo (tipo, valor, activo_id) VALUES ($1, $2, $3)
       ON CONFLICT (tipo, valor) DO UPDATE SET activo_id = EXCLUDED.activo_id`,
      [tipo, valor, activoId],
    );
  }
}

/**
 * Recibe los cambios de un dispositivo. Devuelve, por registro, la
 * versión final del servidor para que el dispositivo la adopte.
 */
export async function recibirCambios(db, dispositivo, registros = []) {
  if (!Array.isArray(registros)) throw Object.assign(new Error("Se esperaba una lista de registros."), { estado: 400 });
  await registrarDispositivo(db, dispositivo);
  const aplicados = [];
  for (const registro of registros) {
    aplicados.push(await guardarRegistro(db, String(dispositivo.id), registro));
  }
  return aplicados;
}

/**
 * Cambios recibidos por el servidor después del cursor, de todas
 * las colecciones, ordenados por recepción. `cursor` de la
 * respuesta es el valor para pedir la siguiente página.
 */
export async function cambiosDesde(db, desde = null, limite = LIMITE_PAGINA) {
  // El cursor viaja como texto con microsegundos: si se pasara por
  // Date de JavaScript se truncaría a milisegundos y la paginación
  // devolvería de nuevo registros ya entregados.
  const cursor = desde ? String(desde) : "1970-01-01T00:00:00.000000Z";
  if (Number.isNaN(new Date(cursor).getTime())) throw Object.assign(new Error("Cursor inválido."), { estado: 400 });
  const tamano = Math.min(Math.max(Number(limite) || LIMITE_PAGINA, 1), 1000);

  const uniones = Object.entries(COLECCIONES).map(([nombre, config]) =>
    `SELECT '${nombre}' AS coleccion, ${config.id} AS id, datos, eliminado, fecha_recepcion,
            to_char(fecha_recepcion AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS marca
       FROM ganus.${config.tabla}
      WHERE fecha_recepcion > $1::timestamptz${config.discriminador ? ` AND coleccion = '${config.discriminador}'` : ""}`);
  const filas = await db.consultar(
    `${uniones.join("\nUNION ALL\n")}
     ORDER BY fecha_recepcion, coleccion, id
     LIMIT $2`,
    [cursor, tamano + 1],
  );

  const hayMas = filas.length > tamano;
  const pagina = filas.slice(0, tamano);
  const ultimo = pagina.at(-1);
  return {
    cambios: pagina.map(({ coleccion: nombre, id, datos, eliminado }) =>
      (eliminado ? { coleccion: nombre, id, eliminado: true } : { coleccion: nombre, id, datos })),
    cursor: ultimo ? ultimo.marca : cursor,
    hayMas,
  };
}

/** Busca un activo por cualquiera de sus identificadores. */
export async function buscarActivoPorIdentificador(db, valor) {
  const [fila] = await db.consultar(
    `SELECT a.datos FROM ganus.identificador_activo i
       JOIN ganus.activo a ON a.activo_id = i.activo_id
      WHERE lower(i.valor) = lower($1) AND NOT a.eliminado
      LIMIT 1`,
    [String(valor ?? "").trim()],
  );
  return fila?.datos ?? null;
}

/** Conteo de registros por tabla y cumplimiento por finca. */
export async function resumen(db) {
  const conteos = {};
  for (const [nombre, config] of Object.entries(COLECCIONES)) {
    const filtro = config.discriminador ? ` AND coleccion = '${config.discriminador}'` : "";
    const [fila] = await db.consultar(`SELECT COUNT(*)::int AS total FROM ganus.${config.tabla} WHERE NOT eliminado${filtro}`);
    conteos[nombre] = fila.total;
  }
  const dispositivos = await db.consultar(
    "SELECT dispositivo_id AS id, nombre, usuario, ultima_sincronizacion FROM ganus.dispositivo ORDER BY ultima_sincronizacion DESC NULLS LAST",
  );
  const cumplimiento = await db.consultar("SELECT * FROM ganus.v_cumplimiento_finca ORDER BY finca");
  return { conteos, dispositivos, cumplimiento };
}
