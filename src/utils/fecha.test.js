import { describe, expect, test } from "vitest";

import { aFecha, formatearFecha } from "./fecha";

describe("fechas sin hora", () => {
  test("se leen como fecha local, sin correrse un día", () => {
    const fecha = aFecha("2026-12-05");
    expect([fecha.getFullYear(), fecha.getMonth(), fecha.getDate()]).toEqual([2026, 11, 5]);
  });

  test("los valores vacíos o inválidos se muestran como guion", () => {
    expect(formatearFecha("")).toBe("-");
    expect(formatearFecha("no-es-fecha")).toBe("-");
  });
});
