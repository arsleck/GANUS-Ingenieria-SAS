import { describe, expect, test } from "vitest";

import { leerVinculo, textoVinculo } from "./qrService";

describe("qrService · QR de vinculación", () => {
  test("lleva dirección y clave y se lee de vuelta", () => {
    const texto = textoVinculo({ url: "https://ganus.example.com", clave: "abc-123" });
    expect(leerVinculo(texto)).toEqual({ url: "https://ganus.example.com", clave: "abc-123" });
  });

  test("ignora códigos que no son de GANUS o con dirección inválida", () => {
    expect(leerVinculo("GAN-0001")).toBeNull();
    expect(leerVinculo('GANUS-SERVIDOR:{"url":"ftp://x"}')).toBeNull();
    expect(leerVinculo("GANUS-SERVIDOR:no-es-json")).toBeNull();
  });
});
