import { describe, expect, test } from "vitest";

import { cifrarPassword, esHashPassword, verificarPassword } from "./passwordService";

describe("passwordService", () => {
  test("no guarda la contraseña en texto plano", () => {
    const huella = cifrarPassword("clave-segura");
    expect(esHashPassword(huella)).toBe(true);
    expect(huella).not.toContain("clave-segura");
  });

  test("verifica solo la contraseña correcta", () => {
    const huella = cifrarPassword("clave-segura");
    expect(verificarPassword("clave-segura", huella)).toBe(true);
    expect(verificarPassword("otra", huella)).toBe(false);
    expect(verificarPassword("clave-segura", "texto-plano")).toBe(false);
  });

  test("usa una sal distinta en cada huella", () => {
    expect(cifrarPassword("123456")).not.toBe(cifrarPassword("123456"));
  });
});
