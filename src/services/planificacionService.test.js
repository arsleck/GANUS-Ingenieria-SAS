import { describe, expect, test, vi } from "vitest";

import { CAMPOS_SEGMENTACION, ESTADOS, inicioDeSemana, proyectarOcurrencias, validarTarea } from "./planificacionService";
import { activosIniciales } from "../data/activos";
import { obtenerActivos } from "./activosService";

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

describe("segmentación por edad", () => {
  const edad = CAMPOS_SEGMENTACION.find((campo) => campo.id === "edadMeses");

  test("cuenta los meses cumplidos desde la fecha de nacimiento", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 5));
    expect(edad.valor({ fechaNacimiento: "2026-03-05" })).toBe(9);
    expect(edad.valor({ fechaNacimiento: "2026-03-06" })).toBe(8);
    expect(edad.valor({ fechaNacimiento: "" })).toBeNull();
    vi.useRealTimers();
  });

  test("los animales del dataset tienen fecha de nacimiento para filtrar por edad", () => {
    const animales = activosIniciales.filter((activo) => activo.categoria === "Animal");
    expect(animales.length).toBeGreaterThan(0);
    expect(animales.every((activo) => edad.valor(activo) > 12)).toBe(true);
  });
});

describe("fecha de nacimiento del dataset", () => {
  test("se completa en una copia que llega sin ella, sin pisar las fechas registradas", () => {
    const copia = activosIniciales.map((activo) => ({ ...activo, fechaNacimiento: "" }));
    copia[1].fechaNacimiento = "2024-02-10";
    localStorage.setItem("ganus_activos", JSON.stringify(copia));
    localStorage.setItem("ganus_activos_version", "3");

    const activos = obtenerActivos();
    expect(activos[0].fechaNacimiento).toBe(activosIniciales[0].fechaNacimiento);
    expect(activos[1].fechaNacimiento).toBe("2024-02-10");
    expect(JSON.parse(localStorage.getItem("ganus_activos"))[0].fechaNacimiento).toBe(activosIniciales[0].fechaNacimiento);
  });
});

describe("validación de fechas de la tarea", () => {
  test("rechaza fechas con formato inválido", () => {
    const errores = validarTarea({ fechaInicio: "2026-12-05T17:41T00:00", fechaFin: "2026-12-10T17:41T18:00", prioridad: "Alta" });
    expect(errores).toContain("Las fechas deben tener el formato fecha y hora (AAAA-MM-DDTHH:MM).");
    expect(validarTarea({ fechaInicio: "2026-12-05T08:00", fechaFin: "2026-12-05T18:00", prioridad: "Alta" }).some((e) => /formato/.test(e))).toBe(false);
  });
});
