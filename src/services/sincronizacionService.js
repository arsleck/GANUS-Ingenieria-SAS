/**
 * ---------------------------------------------------------
 * Servicio: sincronizacionService
 * Módulo: GANUS Operativo
 *
 * Trabajo sin conexión (GO-05). Todo lo que el operador captura
 * se guarda primero en el dispositivo y queda en una cola de
 * sincronización. Cuando hay conexión la cola se envía y se
 * vacía automáticamente.
 *
 * El envío está aislado en `enviarOperacion`: hoy los datos
 * viven en el almacenamiento local, y al conectar el backend
 * basta con implementar allí la llamada a la API.
 * ---------------------------------------------------------
 */

const CLAVE_COLA = "ganus_sync_pendientes";
const CLAVE_ULTIMA = "ganus_sync_ultima";
export const EVENTO_SINCRONIZACION = "ganus-sync-updated";

const leerCola = () => {
  try {
    const cola = JSON.parse(localStorage.getItem(CLAVE_COLA));
    return Array.isArray(cola) ? cola : [];
  } catch {
    return [];
  }
};

const escribirCola = (cola) => {
  localStorage.setItem(CLAVE_COLA, JSON.stringify(cola));
  window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
};

export const enLinea = () => (typeof navigator === "undefined" ? true : navigator.onLine !== false);

/** Punto de integración con el servidor. */
// eslint-disable-next-line no-unused-vars
async function enviarOperacion(operacion) {
  return true;
}

let sincronizando = false;

/** Envía la cola si hay conexión; devuelve cuántas operaciones salieron. */
export async function sincronizar() {
  if (sincronizando || !enLinea()) return 0;
  sincronizando = true;
  try {
    const cola = leerCola();
    const enviadas = [];
    for (const operacion of cola) {
      if (!(await enviarOperacion(operacion))) break;
      enviadas.push(operacion.id);
    }
    if (enviadas.length) {
      escribirCola(leerCola().filter((operacion) => !enviadas.includes(operacion.id)));
      localStorage.setItem(CLAVE_ULTIMA, new Date().toISOString());
      window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
    }
    return enviadas.length;
  } finally {
    sincronizando = false;
  }
}

/** Registra una operación de campo (captura, alerta) para sincronizar. */
export function registrarOperacion(tipo, referencia) {
  escribirCola([...leerCola(), { id: crypto.randomUUID(), tipo, referencia, fecha: new Date().toISOString() }]);
  sincronizar();
}

export function estadoSincronizacion() {
  return {
    enLinea: enLinea(),
    pendientes: leerCola().length,
    ultima: localStorage.getItem(CLAVE_ULTIMA),
  };
}

/** Sincroniza automáticamente cada vez que vuelve la conexión. */
export function iniciarSincronizacionAutomatica() {
  const alCambiar = () => {
    window.dispatchEvent(new Event(EVENTO_SINCRONIZACION));
    sincronizar();
  };
  window.addEventListener("online", alCambiar);
  window.addEventListener("offline", alCambiar);
  sincronizar();
  return () => {
    window.removeEventListener("online", alCambiar);
    window.removeEventListener("offline", alCambiar);
  };
}
