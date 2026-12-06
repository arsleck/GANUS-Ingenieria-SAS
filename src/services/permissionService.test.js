import { describe, expect, test } from "vitest";

import { hasPermission } from "./permissionService";
import { obtenerOrganizacion } from "./organizationStorageService";

describe("matriz de roles predefinidos", () => {
  test("solo el Administrador crea y publica formularios; el Supervisor planifica", () => {
    expect(hasPermission("Administrador", "Formularios", "crear")).toBe(true);
    expect(hasPermission("Supervisor", "Formularios", "ver")).toBe(true);
    expect(hasPermission("Supervisor", "Formularios", "crear")).toBe(false);
    expect(hasPermission("Supervisor", "Formularios", "editar")).toBe(false);
    expect(hasPermission("Supervisor", "Planificación", "crear")).toBe(true);
    expect(hasPermission("Administrador", "Planificación", "crear")).toBe(true);
  });

  test("el Administrador crea usuarios; Supervisor y Dueño solo consultan la organización", () => {
    expect(hasPermission("Administrador", "Usuarios", "crear")).toBe(true);
    expect(hasPermission("Supervisor", "Usuarios", "crear")).toBe(false);
    expect(hasPermission("Supervisor", "Grupo Empresarial", "editar")).toBe(false);
    expect(hasPermission("Dueño", "Planificación", "crear")).toBe(false);
    expect(hasPermission("Dueño", "Inventario", "ver")).toBe(true);
  });

  test("el operador solo ve su espacio de campo", () => {
    expect(hasPermission("Operador", "Operativo", "ver")).toBe(true);
    expect(hasPermission("Operador", "Planificación", "ver")).toBe(false);
    expect(hasPermission("Operador", "Grupo Empresarial", "ver")).toBe(false);
  });

  test("la estrategia la define el Administrador; Supervisor y Dueño la consultan", () => {
    expect(hasPermission("Administrador", "Knowledge", "crear")).toBe(true);
    expect(hasPermission("Supervisor", "Knowledge", "ver")).toBe(true);
    expect(hasPermission("Supervisor", "Knowledge", "editar")).toBe(false);
    expect(hasPermission("Dueño", "Knowledge", "editar")).toBe(false);
    expect(hasPermission("Dueño", "Reportes", "exportar")).toBe(true);
    expect(hasPermission("Operador", "Reportes", "ver")).toBe(false);
    expect(hasPermission("Operador", "Advisory", "ver")).toBe(false);
  });

  test("una matriz guardada con una versión anterior se actualiza a la vigente", () => {
    const organizacion = obtenerOrganizacion();
    const supervisor = organizacion.roles.find((rol) => rol.nombre === "Supervisor");
    supervisor.versionPermisos = 1;
    supervisor.permisosDetalle = supervisor.permisosDetalle.map((m) => ({ ...m, crear: true, editar: true }));
    localStorage.setItem("ganus_organization", JSON.stringify(organizacion));

    expect(hasPermission("Supervisor", "Formularios", "crear")).toBe(false);
  });
});
