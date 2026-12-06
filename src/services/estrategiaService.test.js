import { beforeEach, describe, expect, test } from "vitest";

import {
  ESTADOS_OBJETIVO,
  TIPOS_HALLAZGO,
  diagnosticoEstrategico,
  evaluarObjetivo,
  evaluarRegla,
  guardarObjetivo,
  guardarReglaNegocio,
  obtenerObjetivos,
  obtenerReglasNegocio,
} from "./estrategiaService";

const indicador = (id, valor, mejor = "alto", unidad = "%") => ({ id, nombre: id, valor, texto: valor === null ? "—" : String(valor), unidad, mejor });

describe("objetivos estratégicos", () => {
  beforeEach(() => localStorage.clear());

  test("un cliente nuevo arranca con objetivos y reglas sugeridos", () => {
    expect(obtenerObjetivos().length).toBeGreaterThan(0);
    expect(obtenerReglasNegocio().length).toBeGreaterThan(0);
    // No se escriben hasta que el usuario los edite: no ensucian la sincronización.
    expect(localStorage.getItem("ganus_objetivos_estrategicos")).toBeNull();
  });

  test("valida nombre, indicador y meta, y asigna un código consecutivo", () => {
    expect(() => guardarObjetivo({ nombre: "", indicadorId: "peso", meta: 400 })).toThrow(/nombre/);
    expect(() => guardarObjetivo({ nombre: "Peso", indicadorId: "otro", meta: 400 })).toThrow(/indicador/);
    expect(() => guardarObjetivo({ nombre: "Peso", indicadorId: "peso", meta: "" })).toThrow(/meta/);
    const lista = guardarObjetivo({ nombre: "Subir el peso", indicadorId: "peso", meta: "450" });
    const nuevo = lista.at(-1);
    expect(nuevo.id).toBe("OBJ-0005");
    expect(nuevo.meta).toBe(450);
  });

  test("se cumple al alcanzar la meta; si lo bueno es bajar, al quedar por debajo", () => {
    const hoy = new Date(2026, 11, 5);
    expect(evaluarObjetivo({ meta: 90 }, indicador("cumplimiento", 95), hoy).estado).toBe(ESTADOS_OBJETIVO.CUMPLIDO);
    expect(evaluarObjetivo({ meta: 90 }, indicador("cumplimiento", 81), hoy)).toMatchObject({ estado: ESTADOS_OBJETIVO.EN_CURSO, avance: 90 });
    expect(evaluarObjetivo({ meta: 90 }, indicador("cumplimiento", 45), hoy)).toMatchObject({ estado: ESTADOS_OBJETIVO.EN_RIESGO, avance: 50 });
    expect(evaluarObjetivo({ meta: 2 }, indicador("mortalidad", 1.5, "bajo"), hoy).estado).toBe(ESTADOS_OBJETIVO.CUMPLIDO);
    expect(evaluarObjetivo({ meta: 2 }, indicador("mortalidad", 4, "bajo"), hoy)).toMatchObject({ estado: ESTADOS_OBJETIVO.EN_RIESGO, avance: 50 });
  });

  test("sin datos o con la fecha límite vencida lo indica", () => {
    const hoy = new Date(2026, 11, 5);
    expect(evaluarObjetivo({ meta: 90 }, indicador("cumplimiento", null), hoy).estado).toBe(ESTADOS_OBJETIVO.SIN_DATOS);
    expect(evaluarObjetivo({ meta: 90, fechaLimite: "2026-11-30" }, indicador("cumplimiento", 40), hoy).estado).toBe(ESTADOS_OBJETIVO.VENCIDO);
  });
});

describe("reglas de negocio y diagnóstico", () => {
  beforeEach(() => localStorage.clear());

  test("valida la regla completa", () => {
    expect(() => guardarReglaNegocio({ nombre: "X", indicadorId: "vencidas", operador: ">", umbral: 3, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "" })).toThrow(/recomendación/);
    expect(() => guardarReglaNegocio({ nombre: "X", indicadorId: "vencidas", operador: "!=", umbral: 3, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Y" })).toThrow(/condición/);
  });

  test("una regla se cumple solo si está activa y el indicador tiene valor", () => {
    const regla = { activa: true, operador: ">", umbral: 3 };
    expect(evaluarRegla(regla, indicador("vencidas", 5))).toBe(true);
    expect(evaluarRegla(regla, indicador("vencidas", 3))).toBe(false);
    expect(evaluarRegla({ ...regla, activa: false }, indicador("vencidas", 5))).toBe(false);
    expect(evaluarRegla(regla, indicador("vencidas", null))).toBe(false);
  });

  test("el diagnóstico pone los riesgos antes que las oportunidades", () => {
    const indicadores = [indicador("vencidas", 6, "bajo", "tareas"), indicador("prenez", 85), indicador("cumplimiento", 40)];
    const objetivos = [{ id: "O1", nombre: "Cumplir", indicadorId: "cumplimiento", meta: 90, activo: true }];
    const reglas = [
      { id: "R1", nombre: "Preñez alta", indicadorId: "prenez", operador: ">=", umbral: 80, tipo: TIPOS_HALLAZGO.OPORTUNIDAD, recomendacion: "Planear partos", activa: true },
      { id: "R2", nombre: "Vencidas", indicadorId: "vencidas", operador: ">", umbral: 3, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Reprogramar", activa: true },
    ];
    const { hallazgos, resumen } = diagnosticoEstrategico({ indicadores, objetivos, reglas, hoy: new Date(2026, 11, 5) });
    expect(hallazgos.map((h) => h.tipo)).toEqual([TIPOS_HALLAZGO.RIESGO, TIPOS_HALLAZGO.RIESGO, TIPOS_HALLAZGO.OPORTUNIDAD]);
    expect(resumen).toMatchObject({ objetivos: 1, enRiesgo: 1, riesgos: 2, oportunidades: 1 });
  });
});
