/**
 * ---------------------------------------------------------
 * Servicio: authService
 * Módulo: Seguridad
 *
 * Responsabilidad:
 * Autenticar usuarios contra el catálogo de Organización.
 * No administra sesiones (ver sessionManager).
 *
 * Modelo de acceso:
 * - La plataforma se entrega con un único usuario cliente:
 *   "Administrador1" (rol Administrador). Ese usuario completa
 *   sus datos en el primer ingreso y crea los demás usuarios.
 * - "admin" es otro nombre de acceso para "Administrador1", con su
 *   misma contraseña: 123456 hasta que complete el perfil y después
 *   la que él defina. Es el acceso de la plataforma base.
 * - "superusuario" es la cuenta interna de soporte GANUS. No aparece
 *   en el catálogo de usuarios del cliente.
 * - Ninguno de los dos nombres se puede usar para un usuario nuevo.
 * ---------------------------------------------------------
 */

import { obtenerOrganizacion } from "./organizationStorageService";
import { registrarEvento } from "./auditService";
import { verificarPassword } from "./passwordService";

const SUPERUSUARIO_INTERNO = {
    usuario: "superusuario",
    password: "123456",
};

/** Nombres de acceso alternos: "admin" entra a la cuenta Administrador1. */
const ALIAS_DE_ACCESO = { admin: "administrador1" };

/** Nombres que no pueden asignarse a un usuario del cliente. */
export const USUARIOS_RESERVADOS = [...Object.keys(ALIAS_DE_ACCESO), SUPERUSUARIO_INTERNO.usuario];

const normalizar = (valor) => String(valor ?? "").trim().toLowerCase();

const registrarIngreso = (nombre, rol) => {
    registrarEvento({
        usuario: nombre,
        rol,
        modulo: "Seguridad",
        accion: "Inicio de sesión",
        descripcion: `${nombre} inició sesión correctamente.`,
        resultado: "Éxito",
    });
};

/**
 * ---------------------------------------------------------
 * Iniciar sesión
 * Retorna el usuario de sesión o null si las credenciales
 * no son válidas o el usuario está inactivo.
 * ---------------------------------------------------------
 */
export function iniciarSesion(usuario, password) {

    if (
        normalizar(usuario) === SUPERUSUARIO_INTERNO.usuario &&
        password === SUPERUSUARIO_INTERNO.password
    ) {
        registrarIngreso("Soporte GANUS", "Superusuario");
        return {
            id: 0,
            usuario: SUPERUSUARIO_INTERNO.usuario,
            nombre: "Soporte GANUS",
            rol: "Superusuario",
            interno: true,
        };
    }

    const { users = [] } = obtenerOrganizacion();
    const acceso = ALIAS_DE_ACCESO[normalizar(usuario)] ?? normalizar(usuario);

    const encontrado = users.find((item) =>
        normalizar(item.usuario ?? item.nombre) === acceso
    );

    if (!encontrado || encontrado.estado === "Inactivo") {
        return null;
    }

    if (!verificarPassword(password, encontrado.passwordHash)) {
        return null;
    }

    registrarIngreso(encontrado.nombre, encontrado.rol);

    return {
        id: encontrado.id,
        usuario: encontrado.usuario ?? encontrado.nombre,
        nombre: encontrado.nombre,
        rol: encontrado.rol,
        grupoEmpresarial: encontrado.grupoEmpresarial ?? "",
        finca: encontrado.finca ?? "",
        debeCompletarPerfil: Boolean(encontrado.debeCompletarPerfil),
    };

}
