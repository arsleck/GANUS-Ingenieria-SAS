import { afterEach, describe, expect, test, vi } from "vitest";

import { DURACION_MAXIMA, INACTIVIDAD_MAXIMA, guardarSesion, obtenerSesion, sesionVencida } from "./sessionService";
import { login, obtenerUsuarioSesion } from "./sessionManager";
import { obtenerOrganizacion } from "./organizationStorageService";
import { esPerfilOperativo } from "./permissionGuard";

afterEach(() => vi.useRealTimers());

describe("vencimiento de la sesión", () => {
  test("vence por inactividad aunque la app se haya cerrado", () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 5, 8, 0) });
    guardarSesion({ id: "USR-1", rol: "Administrador" });
    expect(obtenerSesion()).not.toBeNull();

    vi.setSystemTime(Date.now() + INACTIVIDAD_MAXIMA + 1000);
    expect(obtenerSesion()).toBeNull();
    // Y se elimina del dispositivo.
    expect(localStorage.getItem("ganus_session")).toBeNull();
  });

  test("tiene una duración máxima aunque haya actividad", () => {
    const ahora = Date.now();
    expect(sesionVencida({ inicio: ahora - DURACION_MAXIMA - 1, ultimaActividad: ahora })).toBe(true);
    expect(sesionVencida({ inicio: ahora - 1000, ultimaActividad: ahora })).toBe(false);
  });

  test("las sesiones guardadas por versiones anteriores no se aceptan", () => {
    localStorage.setItem("ganus_session", JSON.stringify({ id: 0, rol: "Superusuario", interno: true }));
    expect(obtenerSesion()).toBeNull();
  });
});

describe("usuario de la sesión", () => {
  test("toma el rol vigente y se cierra si el usuario se desactiva", () => {
    expect(login("Administrador1", "123456")).toBe(true);
    expect(obtenerUsuarioSesion()).toMatchObject({ id: "USR-0001", rol: "Administrador" });

    const organizacion = obtenerOrganizacion();
    organizacion.users[0].estado = "Inactivo";
    localStorage.setItem("ganus_organization", JSON.stringify(organizacion));

    expect(obtenerUsuarioSesion()).toBeNull();
  });

  test("el personal de campo se reconoce para enviarlo a su buzón", () => {
    expect(esPerfilOperativo("Operador")).toBe(true);
    expect(esPerfilOperativo("Administrador")).toBe(false);
  });
});
