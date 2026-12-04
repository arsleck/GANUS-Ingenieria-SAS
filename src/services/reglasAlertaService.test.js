import { describe, expect, test } from "vitest";

import { guardarRegla, obtenerReglas, procesarAlertaNueva, reglaNueva, reglaParaAlerta } from "./reglasAlertaService";

const regla = (cambios = {}) => ({ ...reglaNueva(), id: "R-1", nombre: "Revisión sanitaria", formularioId: "FE-TPL-01", recursoId: "USR-0002", ...cambios });

describe("reglas alerta → tarea", () => {
  test("aplica la primera regla activa que coincide en prioridad y tipo", () => {
    const reglas = [
      regla({ id: "R-1", activa: false, prioridades: ["Crítica"] }),
      regla({ id: "R-2", prioridades: ["Crítica", "Alta"], tiposAlerta: ["SANIDAD"] }),
      regla({ id: "R-3", prioridades: ["Alta"] }),
    ];
    expect(reglaParaAlerta({ prioridad: "Crítica", tipoAlerta: "SANIDAD" }, reglas)?.id).toBe("R-2");
    expect(reglaParaAlerta({ prioridad: "Alta", tipoAlerta: "CLIMA" }, reglas)?.id).toBe("R-3");
    expect(reglaParaAlerta({ prioridad: "Baja", tipoAlerta: "SANIDAD" }, reglas)).toBeNull();
  });

  test("una regla sin tipos aplica a cualquier tipo de alerta", () => {
    expect(reglaParaAlerta({ prioridad: "Crítica", tipoAlerta: "CLIMA" }, [regla({ tiposAlerta: [] })])?.id).toBe("R-1");
  });

  test("valida la regla antes de guardarla", () => {
    expect(() => guardarRegla({ ...reglaNueva(), nombre: "" })).toThrow(/nombre/);
    expect(() => guardarRegla({ ...reglaNueva(), nombre: "Sin formulario" })).toThrow(/formulario/);
    expect(obtenerReglas()).toEqual([]);
  });

  test("sin un activo identificado la alerta queda pendiente para gestionarla a mano", () => {
    guardarRegla({ ...regla(), prioridades: ["Crítica"] });
    const resultado = procesarAlertaNueva({ id: 1, prioridad: "Crítica", tipoAlerta: "SANIDAD", titulo: "Animal caído" });
    expect(resultado.motivo).toMatch(/no identifica un activo/);
  });

  test("ninguna regla aplica: la alerta sigue su curso normal", () => {
    expect(procesarAlertaNueva({ id: 1, prioridad: "Baja", tipoAlerta: "SANIDAD" })).toBeNull();
  });
});
