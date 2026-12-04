import { describe, expect, test } from "vitest";

import { iniciarSesion } from "./authService";
import { obtenerOrganizacion } from "./organizationStorageService";
import { completarPerfilUsuario, crearUsuario } from "./organizationService";

describe("inicio de sesión", () => {
  test("la cuenta inicial Administrador1 entra y debe completar su perfil", () => {
    const sesion = iniciarSesion("administrador1", "123456");
    expect(sesion).toMatchObject({ usuario: "Administrador1", rol: "Administrador", debeCompletarPerfil: true });
    expect(iniciarSesion("Administrador1", "equivocada")).toBeNull();
  });

  test("al completar el perfil la contraseña inicial deja de servir", () => {
    completarPerfilUsuario("USR-0001", { nombre: "Ana Pérez", correo: "ana@finca.test", password: "nueva-clave" });
    expect(iniciarSesion("Administrador1", "123456")).toBeNull();
    expect(iniciarSesion("Administrador1", "nueva-clave")).toMatchObject({ nombre: "Ana Pérez", debeCompletarPerfil: false });
  });

  test("los usuarios creados por el administrador entran con su contraseña inicial", () => {
    obtenerOrganizacion();
    crearUsuario({ nombre: "Luis Gómez", correo: "luis@finca.test", usuario: "lgomez", password: "inicial1", rol: "Operador", estado: "Activo" });
    expect(iniciarSesion("LGomez", "inicial1")).toMatchObject({ nombre: "Luis Gómez", rol: "Operador" });
  });

  test("migra las contraseñas guardadas en texto plano por versiones anteriores", () => {
    const organizacion = obtenerOrganizacion();
    organizacion.users.push({ id: "USR-9", usuario: "antiguo", password: "clave-vieja", nombre: "Antiguo", rol: "Operador", estado: "Activo" });
    localStorage.setItem("ganus_organization", JSON.stringify(organizacion));

    expect(iniciarSesion("antiguo", "clave-vieja")).toMatchObject({ nombre: "Antiguo" });
    const guardado = localStorage.getItem("ganus_organization");
    expect(guardado).not.toContain("clave-vieja");
    expect(guardado).not.toContain("\"password\"");
  });

  test("un usuario inactivo no puede ingresar", () => {
    const organizacion = obtenerOrganizacion();
    organizacion.users[0].estado = "Inactivo";
    localStorage.setItem("ganus_organization", JSON.stringify(organizacion));
    expect(iniciarSesion("Administrador1", "123456")).toBeNull();
  });
});
