import { describe, expect, test } from "vitest";

import { ESTADOS, inicioDeSemana, proyectarOcurrencias } from "./planificacionService";

const tareaPeriodica = (cambios = {}) => ({
  id: "T-1",
  nombre: "Pesaje semanal",
  estado: ESTADOS.DISPONIBLE,
  fechaInicio: "2026-12-07T08:00",
  fechaFin: "2026-12-07T10:00",
  periodicidad: { activa: true, cadaDias: 7, repeticiones: 4 },
  ...cambios,
});

describe("repeticiones proyectadas en el calendario", () => {
  test("proyecta las repeticiones restantes sin pasar el número definido", () => {
    const proyectadas = proyectarOcurrencias([tareaPeriodica()], new Date(2027, 2, 1));
    expect(proyectadas.map((t) => t.fechaInicio)).toEqual(["2026-12-14T08:00", "2026-12-21T08:00", "2026-12-28T08:00"]);
    expect(proyectadas.every((t) => t.proyectada && t.origenId === "T-1" && t.estado === ESTADOS.PROGRAMADA)).toBe(true);
    // Conservan la duración de la tarea origen.
    expect(proyectadas[0].fechaFin).toBe("2026-12-14T10:00");
  });

  test("se detiene en la fecha límite del calendario", () => {
    expect(proyectarOcurrencias([tareaPeriodica()], new Date(2026, 11, 20))).toHaveLength(1);
  });

  test("cuenta las repeticiones que ya existen como tareas reales", () => {
    const serie = [tareaPeriodica(), { ...tareaPeriodica(), id: "T-2", serieId: "T-1", fechaInicio: "2026-12-14T08:00", fechaFin: "2026-12-14T10:00" }];
    expect(proyectarOcurrencias(serie, new Date(2027, 2, 1)).map((t) => t.fechaInicio)).toEqual(["2026-12-21T08:00", "2026-12-28T08:00"]);
  });

  test("no proyecta tareas cerradas ni sin periodicidad", () => {
    const tareas = [
      tareaPeriodica({ estado: ESTADOS.CANCELADA }),
      tareaPeriodica({ id: "T-3", periodicidad: { activa: false } }),
    ];
    expect(proyectarOcurrencias(tareas, new Date(2027, 2, 1))).toEqual([]);
  });

  test("la semana empieza el lunes", () => {
    expect(inicioDeSemana(new Date(2026, 11, 6)).getDate()).toBe(30); // domingo 6 → lunes 30 nov
    expect(inicioDeSemana(new Date(2026, 11, 7)).getDate()).toBe(7);
  });
});
