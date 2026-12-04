/**
 * ---------------------------------------------------------
 * Servicio: sincronizacionService
 * Módulo: GANUS Operativo
 *
 * Trabajo sin conexión (GO-05) y sincronización con el servidor.
 *
 * Todo se guarda primero en el dispositivo. Cuando hay conexión y
 * un servidor configurado:
 *   1. Se envían los registros que cambiaron en este dispositivo
 *      desde la última sincronización (se detectan comparando una
 *      huella de cada registro).
 *   2. Se descargan los cambios que otros dispositivos enviaron
 *      después del cursor de este dispositivo.
 * Sin servidor configurado la plataforma trabaja solo en local.
 * ---------------------------------------------------------
 */

import { obtenerSesion } from "./sessionService";

const CLAVE_COLA = "ganus_sync_pendientes";
const CLAVE_ULTIMA = "ganus_sync_ultima";
const CLAVE_ESTADO = "ganus_sync_estado";
const CLAVE_SERVIDOR = "ganus_servidor";
export const EVENTO_SINCRONIZACION = "ganus-sync-updated";

/** Colecciones sincronizadas: nombre en la API → clave local y evento a notificar. */
const COLECCIONES = {
  activos: { clave: "ganus_activos", evento: "activos-updated" },
  formularios: { clave: "ganus_field_engine_templates", evento: "field-engine-updated" },
  tareas: { clave: "ganus_planificacion_tareas", evento: "planificacion-updated" },
  capturas: { clave: "ganus_field_engine_responses", evento: "field-engine-updated" },
  alertas: { clave: "ganus_alertas", evento: "ganus-alertas-actualizadas" },
};

const TAMANO_LOTE = 2_500_000; // caracteres de JSON por envío
const TIEMPO_ESPERA = 30_000;

const leerJson = (clave, defecto) => {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? defecto;
  } catch {
    return defecto;
  }
};

/* ---------------------------------------------------------
 * Configuración del servidor
 * --------------------------------------------------------- */

/** URL por defecto del build (VITE_GANUS_API_URL), si existe. */
const URL_POR_DEFECTO = import.meta.env?.VITE_GANUS_API_URL ?? "";

export function obtenerServidor() {
  const guardado = leerJson(CLAVE_SERVIDOR, {});
  return { url: guardado.url ?? URL_POR_DEFECTO, clave: guardado.clave ?? "" };
}

const normalizarUrl = (url) => String(url ?? "").trim().replace(/\/+$/, "").replace(/\/api$/, "");

export function guardarServidor({ url, clave }) {
  const limpia = normalizarUrl(url);
  if (limpia && !/^https?:\/\//i.test(limpia)) throw new Error("La dirección debe empezar por http:// o https://");
  localStorage.setItem(CLAVE_SERVIDOR, JSON.stringify({ url: limpia, clave: String(clave ?? "").trim() }));
  window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
}

export const servidorConfigurado = () => Boolean(obtenerServidor().url);

async function llamarApi(ruta, { metodo = "GET", cuerpo, servidor = obtenerServidor() } = {}) {
  const control = new AbortController();
  const espera = setTimeout(() => control.abort(), TIEMPO_ESPERA);
  try {
    const respuesta = await fetch(`${normalizarUrl(servidor.url)}${ruta}`, {
      method: metodo,
      headers: { "Content-Type": "application/json", ...(servidor.clave ? { "x-ganus-clave": servidor.clave } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: control.signal,
    });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) throw new Error(datos.error || `El servidor respondió ${respuesta.status}.`);
    return datos;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("El servidor no respondió a tiempo.", { cause: error });
    if (error instanceof TypeError) throw new Error("No fue posible conectar con el servidor.", { cause: error });
    throw error;
  } finally {
    clearTimeout(espera);
  }
}

/** Comprueba la conexión con un servidor (sin guardarlo). */
export async function probarServidor(servidor = obtenerServidor()) {
  const salud = await llamarApi("/api/salud", { servidor });
  if (!salud.ok) throw new Error(`Base de datos ${salud.baseDeDatos ?? "no disponible"}.`);
  // Valida también la clave con una ruta protegida.
  const resumen = await llamarApi("/api/resumen", { servidor });
  return { ...salud, ...resumen };
}

/* ---------------------------------------------------------
 * Estado local de la sincronización
 * --------------------------------------------------------- */

const leerEstado = () => {
  const estado = leerJson(CLAVE_ESTADO, {});
  if (!estado.dispositivoId) {
    // Identidad estable del dispositivo desde la primera lectura.
    estado.dispositivoId = crypto.randomUUID();
    localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  }
  return {
    dispositivoId: estado.dispositivoId,
    cursor: estado.cursor ?? null,
    huellas: estado.huellas ?? {},
    error: estado.error ?? "",
  };
};

const escribirEstado = (estado) => localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));

/**
 * Texto canónico de un valor: claves ordenadas, para que la huella no
 * dependa del orden (PostgreSQL JSONB devuelve las claves reordenadas).
 */
const canonico = (valor) => {
  if (Array.isArray(valor)) return `[${valor.map(canonico).join(",")}]`;
  if (valor && typeof valor === "object") {
    return `{${Object.keys(valor).sort().filter((k) => valor[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canonico(valor[k])}`).join(",")}}`;
  }
  return JSON.stringify(valor) ?? "null";
};

/** Huella corta de un registro para saber si cambió. */
function huella(registro) {
  const texto = canonico(registro);
  let h = 5381;
  for (let i = 0; i < texto.length; i += 1) h = ((h << 5) + h + texto.charCodeAt(i)) | 0;
  return `${(h >>> 0).toString(36)}${texto.length.toString(36)}`;
}

const leerColeccion = (nombre) => {
  const datos = leerJson(COLECCIONES[nombre].clave, []);
  return Array.isArray(datos) ? datos : [];
};

const leerCola = () => {
  const cola = leerJson(CLAVE_COLA, []);
  return Array.isArray(cola) ? cola : [];
};

const escribirCola = (cola) => {
  localStorage.setItem(CLAVE_COLA, JSON.stringify(cola));
  window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
};

export const enLinea = () => (typeof navigator === "undefined" ? true : navigator.onLine !== false);

/** Registros que cambiaron en el dispositivo desde la última sincronización. */
function cambiosLocales(estado) {
  return Object.keys(COLECCIONES).flatMap((nombre) =>
    leerColeccion(nombre)
      .filter((registro) => registro?.id !== undefined && registro?.id !== null)
      .map((registro) => ({ nombre, registro, huella: huella(registro) }))
      .filter(({ nombre: coleccion, registro, huella: actual }) => estado.huellas[coleccion]?.[String(registro.id)] !== actual));
}

/**
 * Une las capturas de una tarea que cambió aquí y en otro
 * dispositivo (misma regla que aplica el servidor).
 */
function fusionarTareaLocal(local, remota) {
  const ejecuciones = { ...(remota.ejecuciones ?? {}), ...(local.ejecuciones ?? {}) };
  const fusionada = { ...local, ejecuciones };
  const poblacion = fusionada.poblacion ?? [];
  if (!["Completada", "Cancelada"].includes(fusionada.estado)) {
    if (poblacion.length && poblacion.every((id) => ejecuciones[id])) fusionada.estado = "Completada";
    else if (Object.keys(ejecuciones).length && ["Programada", "Disponible para campo"].includes(fusionada.estado)) fusionada.estado = "En ejecución";
  }
  return fusionada;
}

/**
 * Aplica registros del servidor a las colecciones locales. Un
 * registro que cambió aquí y aún no se envió se conserva (se
 * enviará en la próxima vuelta); en las tareas se suman capturas.
 *
 * `base` es, por registro, la huella de la última versión que el
 * servidor ya conoce: por defecto la de la sincronización anterior;
 * tras un envío, la de lo que se acaba de enviar.
 */
function aplicarRemotos(estado, remotos, base = new Map(), { adoptar = false } = {}) {
  let novedades = 0;
  const porColeccion = {};
  remotos.forEach((remoto) => { (porColeccion[remoto.coleccion] ||= []).push(remoto); });

  Object.entries(porColeccion).forEach(([nombre, lista]) => {
    if (!COLECCIONES[nombre]) return;
    const registros = leerColeccion(nombre);
    const huellas = (estado.huellas[nombre] ||= {});
    const antes = novedades;
    lista.forEach(({ id, datos }) => {
      const clave = String(id);
      const indice = registros.findIndex((registro) => String(registro.id) === clave);
      const local = indice >= 0 ? registros[indice] : null;
      const conocida = base.get(`${nombre}/${clave}`) ?? huellas[clave];
      // En la primera sincronización (adoptar) los registros que el
      // servidor ya tiene prevalecen sobre la copia inicial local.
      const sinCambiosLocales = !local || conocida === huella(local) || (adoptar && conocida === undefined);
      let final = datos;
      if (!sinCambiosLocales) final = nombre === "tareas" ? fusionarTareaLocal(local, datos) : local;
      if (!local || huella(final) !== huella(local)) novedades += 1;
      if (indice >= 0) registros[indice] = final;
      else registros.push(final);
      // Si se conservó lo local, queda con la huella conocida por el
      // servidor y por eso se reenvía en la próxima sincronización.
      huellas[clave] = final === datos ? huella(final) : conocida;
    });
    // Solo se reescribe y se avisa a las pantallas si algo cambió.
    if (novedades > antes) {
      localStorage.setItem(COLECCIONES[nombre].clave, JSON.stringify(registros));
      window.dispatchEvent(new Event(COLECCIONES[nombre].evento));
    }
  });
  return novedades;
}

/** Divide los registros en lotes que no excedan el tamaño de envío. */
function enLotes(registros) {
  const lotes = [];
  let actual = [];
  let tamano = 0;
  registros.forEach((registro) => {
    const peso = JSON.stringify(registro).length;
    if (actual.length && tamano + peso > TAMANO_LOTE) {
      lotes.push(actual);
      actual = [];
      tamano = 0;
    }
    actual.push(registro);
    tamano += peso;
  });
  if (actual.length) lotes.push(actual);
  return lotes;
}

async function sincronizarConServidor() {
  const estado = leerEstado();
  const sesion = obtenerSesion();
  const dispositivo = {
    id: estado.dispositivoId,
    nombre: /android/i.test(navigator.userAgent) ? "Android" : "Navegador web",
    usuario: sesion?.nombre ?? null,
  };

  // Descarga paginada de lo recibido por el servidor después del cursor.
  const descargar = async (opciones) => {
    let novedades = 0;
    for (let pagina = 0; pagina < 50; pagina += 1) {
      const consulta = new URLSearchParams(estado.cursor ? { desde: estado.cursor } : {});
      const respuesta = await llamarApi(`/api/sync/cambios?${consulta}`);
      // Solo cuentan los registros que traen algo nuevo para este dispositivo.
      novedades += aplicarRemotos(estado, respuesta.cambios, new Map(), opciones);
      estado.cursor = respuesta.cursor;
      if (!respuesta.hayMas) break;
    }
    return novedades;
  };

  // 0. Un dispositivo nuevo trae los mismos datos iniciales que los
  //    demás: primero adopta lo que ya está en el servidor para no
  //    reemplazarlo con su copia de fábrica.
  let recibidos = estado.cursor ? 0 : await descargar({ adoptar: true });

  // 1. Envío de los cambios locales.
  const cambios = cambiosLocales(estado);
  const enviadas = new Map(cambios.map(({ nombre, registro, huella: h }) => [`${nombre}/${registro.id}`, h]));
  const ahora = new Date().toISOString();
  for (const lote of enLotes(cambios.map(({ nombre, registro }) => ({ coleccion: nombre, id: registro.id, actualizado: ahora, datos: registro })))) {
    const { aplicados } = await llamarApi("/api/sync/enviar", { metodo: "POST", cuerpo: { dispositivo, registros: lote } });
    // La versión del servidor (posiblemente fusionada) reemplaza a la
    // local, salvo que el registro haya vuelto a cambiar mientras tanto.
    aplicarRemotos(estado, aplicados, enviadas);
  }

  // 2. Descarga de lo que enviaron los demás.
  recibidos += await descargar();

  estado.error = "";
  escribirEstado(estado);
  return { enviados: cambios.length, recibidos };
}

/* ---------------------------------------------------------
 * API pública (usada por las pantallas)
 * --------------------------------------------------------- */

let sincronizando = false;

/**
 * Sincroniza si hay conexión. Devuelve { enviados, recibidos } o
 * null si no se pudo intentar. Con un servidor configurado, los
 * errores quedan en el estado para mostrarlos.
 */
export async function sincronizar() {
  if (sincronizando || !enLinea()) return null;
  sincronizando = true;
  window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
  try {
    const resultado = servidorConfigurado() ? await sincronizarConServidor() : { enviados: 0, recibidos: 0 };
    escribirCola([]);
    localStorage.setItem(CLAVE_ULTIMA, new Date().toISOString());
    return resultado;
  } catch (error) {
    escribirEstado({ ...leerEstado(), error: error.message });
    return null;
  } finally {
    sincronizando = false;
    window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
  }
}

/** Registra una operación de campo (captura, alerta) para sincronizar. */
export function registrarOperacion(tipo, referencia) {
  escribirCola([...leerCola(), { id: crypto.randomUUID(), tipo, referencia, fecha: new Date().toISOString() }]);
  sincronizar();
}

export function estadoSincronizacion() {
  const estado = leerEstado();
  return {
    enLinea: enLinea(),
    servidor: servidorConfigurado(),
    sincronizando,
    pendientes: leerCola().length,
    ultima: localStorage.getItem(CLAVE_ULTIMA),
    error: servidorConfigurado() ? estado.error : "",
    dispositivoId: estado.dispositivoId,
  };
}

/** Reinicia el cursor para volver a descargar todo del servidor. */
export function reiniciarSincronizacion() {
  const { dispositivoId } = leerEstado();
  escribirEstado({ dispositivoId, cursor: null, huellas: {}, error: "" });
}

let activa = 0;
let detenerActiva = null;

/**
 * Sincroniza al abrir la aplicación, cada vez que vuelve la
 * conexión y cada minuto. Puede llamarse desde varias pantallas:
 * solo se programa una vez.
 */
export function iniciarSincronizacionAutomatica() {
  activa += 1;
  if (activa === 1) {
    const alCambiar = () => {
      window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
      sincronizar();
    };
    window.addEventListener("online", alCambiar);
    window.addEventListener("offline", alCambiar);
    const intervalo = setInterval(() => servidorConfigurado() && sincronizar(), 60_000);
    sincronizar();
    detenerActiva = () => {
      window.removeEventListener("online", alCambiar);
      window.removeEventListener("offline", alCambiar);
      clearInterval(intervalo);
    };
  }
  return () => {
    activa -= 1;
    if (activa === 0) detenerActiva?.();
  };
}
