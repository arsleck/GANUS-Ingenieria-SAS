import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ESTADOS } from "./planificacionService";
import { tendenciaCumplimiento } from "./seguimientoService";

const tarea = (id, fechaFin, estado, completadaEl = null) => ({
  id,
  fechaFin,
  estado,
  historial: completadaEl ? [{ fecha: completadaEl, accion: "Completada" }] : [],
});

describe("tendencia de cumplimiento", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 12, 0)); // miércoles 9 de diciembre
  });
  afterEach(() => vi.useRealTimers());

  test("calcula por semana el cumplimiento y lo cumplido a tiempo", () => {
    const semanaPasada = [
      tarea("a", "2026-12-01T10:00", ESTADOS.COMPLETADA, "2026-12-01T09:00:00"),
      tarea("b", "2026-12-02T10:00", ESTADOS.COMPLETADA, "2026-12-04T09:00:00"),
      tarea("c", "2026-12-03T10:00", ESTADOS.DISPONIBLE),
      tarea("d", "2026-12-04T10:00", ESTADOS.EN_EJECUCION),
    ];
    const semanas = tendenciaCumplimiento(semanaPasada, 2);
    expect(semanas[0]).toMatchObject({ etiqueta: "30/11", total: 4, completadas: 2, cumplimiento: 50, aTiempo: 25, actual: false });
  });

  test("en la semana en curso solo cuentan las tareas que ya vencieron", () => {
    const estaSemana = [
      tarea("a", "2026-12-08T10:00", ESTADOS.COMPLETADA, "2026-12-08T09:00:00"),
      tarea("b", "2026-12-11T10:00", ESTADOS.DISPONIBLE), // vence el viernes
    ];
    const [actual] = tendenciaCumplimiento(estaSemana, 1);
    expect(actual).toMatchObject({ total: 1, cumplimiento: 100, actual: true });
  });

  test("las semanas sin vencimientos quedan vacías", () => {
    expect(tendenciaCumplimiento([], 3).every((semana) => semana.cumplimiento === null)).toBe(true);
  });
});
