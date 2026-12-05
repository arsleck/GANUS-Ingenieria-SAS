/**
 * ==========================================================
 * Servicio: sessionTimeoutService
 *
 * Responsabilidad:
 * Gestionar la expiración automática
 * de la sesión por inactividad.
 *
 * Mientras la plataforma está abierta, el temporizador cierra
 * la sesión tras 30 minutos sin uso. Cada actividad queda
 * registrada en la sesión, de modo que el vencimiento también
 * se respeta al volver a abrir el navegador o la app.
 * ==========================================================
 */

import {
    cerrarSesion,
    haySesionGuardada,
    registrarActividadSesion,
    INACTIVIDAD_MAXIMA,
} from "./sessionService";

let temporizador = null;

// ==========================================================
// Detener temporizador
// ==========================================================

export function detenerTemporizadorSesion() {
    if (temporizador) {
        clearTimeout(temporizador);
        temporizador = null;
    }
}

// ==========================================================
// Reiniciar temporizador
// ==========================================================

export function reiniciarTemporizadorSesion() {
    detenerTemporizadorSesion();
    registrarActividadSesion();

    temporizador = setTimeout(() => {
        // En el login no hay sesión que cerrar ni aviso que mostrar.
        if (!haySesionGuardada()) return;

        cerrarSesion();
        alert("La sesión ha expirado por inactividad.");
        window.location.hash = "#/login";
    }, INACTIVIDAD_MAXIMA);
}

// ==========================================================
// Iniciar temporizador
// ==========================================================

export function iniciarTemporizadorSesion() {
    reiniciarTemporizadorSesion();
}
