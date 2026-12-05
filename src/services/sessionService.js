/**
 * ---------------------------------------------------------
 * Servicio: sessionService
 * Módulo: Seguridad
 *
 * Responsabilidad:
 * Gestionar la sesión del usuario autenticado.
 *
 * La sesión vence aunque el navegador o la app se cierren:
 * por inactividad (30 minutos sin uso) y por duración máxima
 * (12 horas). Así, al volver a abrir GANUS en un equipo
 * compartido no se entra con el usuario anterior.
 * ---------------------------------------------------------
 */

const SESSION_KEY = "ganus_session";

export const INACTIVIDAD_MAXIMA = 30 * 60 * 1000;
export const DURACION_MAXIMA = 12 * 60 * 60 * 1000;
const INTERVALO_ACTIVIDAD = 30 * 1000;

/**
 * Guarda la sesión.
 */
export function guardarSesion(usuario) {
    const ahora = Date.now();
    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...usuario, inicio: ahora, ultimaActividad: ahora })
    );
}

/** Una sesión sin marcas de tiempo (versiones anteriores) se trata como vencida. */
export function sesionVencida(sesion, ahora = Date.now()) {
    if (!sesion?.inicio || !sesion?.ultimaActividad) return true;
    return ahora - sesion.ultimaActividad > INACTIVIDAD_MAXIMA || ahora - sesion.inicio > DURACION_MAXIMA;
}

/**
 * Obtiene la sesión vigente; si venció, la elimina.
 */
export function obtenerSesion() {
    let sesion;
    try {
        sesion = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    } catch {
        sesion = null;
    }
    if (!sesion) return null;
    if (sesionVencida(sesion)) {
        cerrarSesion();
        return null;
    }
    return sesion;
}

/**
 * Registra uso de la plataforma (como mucho cada 30 s) para que
 * la inactividad se cuente también entre aperturas.
 */
export function registrarActividadSesion() {
    const sesion = obtenerSesion();
    if (!sesion) return;
    const ahora = Date.now();
    if (ahora - sesion.ultimaActividad < INTERVALO_ACTIVIDAD) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...sesion, ultimaActividad: ahora }));
}

/**
 * Elimina la sesión.
 */
export function cerrarSesion() {
    localStorage.removeItem(SESSION_KEY);
}

/** Hay una sesión guardada, esté o no vencida. */
export const haySesionGuardada = () => localStorage.getItem(SESSION_KEY) !== null;

/**
 * Indica si existe una sesión vigente.
 */
export function haySesion() {
    return obtenerSesion() !== null;
}
