/**
 * ==========================================================
 * Servicio: sessionManager
 * Módulo: Seguridad
 *
 * Responsabilidad:
 * Coordinar el ciclo de vida completo
 * de la sesión del usuario.
 * ==========================================================
 */

import {

    guardarSesion,

    cerrarSesion,

    obtenerSesion,

} from "./sessionService";

import {

    iniciarMonitoreoActividad,

    detenerMonitoreoActividad,

} from "./activityListenerService";

import {

    iniciarSesion,

} from "./authService";

import { obtenerOrganizacion } from "./organizationStorageService";

/**
 * ==========================================================
 * Login
 * ==========================================================
 */
export function login(usuario, password) {

    const usuarioAutenticado = iniciarSesion(

        usuario,

        password

    );

    if (!usuarioAutenticado) {

        return false;

    }

    guardarSesion(

        usuarioAutenticado

    );

    iniciarMonitoreoActividad();

    return true;

}

/**
 * ==========================================================
 * Restaurar sesión
 * ==========================================================
 */
export function restaurarSesion() {

    const sesion = obtenerSesion();

    if (!sesion) {

        return null;

    }

    iniciarMonitoreoActividad();

    return sesion;

}

/**
 * ==========================================================
 * Cerrar sesión
 * ==========================================================
 */
export function logout() {

    detenerMonitoreoActividad();

    cerrarSesion();

}

/**
 * ==========================================================
 * Obtener usuario autenticado
 * ==========================================================
 */
export function obtenerUsuarioSesion() {

    const sesion = obtenerSesion();

    if (!sesion) {

        return null;

    }

    // El soporte interno no vive en el catálogo de usuarios.
    if (sesion.interno) {

        return sesion;

    }

    // El rol y el estado se toman del catálogo vigente, no de lo que
    // quedó guardado en el navegador: si el usuario fue desactivado,
    // eliminado o cambió de rol, la sesión se ajusta o se cierra.
    const { users = [] } = obtenerOrganizacion();

    const vigente = users.find((item) => item.id === sesion.id);

    if (!vigente || vigente.estado === "Inactivo") {

        cerrarSesion();

        return null;

    }

    return {

        ...sesion,

        nombre: vigente.nombre,

        rol: vigente.rol,

        finca: vigente.finca ?? "",

        grupoEmpresarial: vigente.grupoEmpresarial ?? "",

        debeCompletarPerfil: Boolean(vigente.debeCompletarPerfil),

    };

}
