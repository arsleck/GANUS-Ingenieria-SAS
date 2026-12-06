import { describe, expect, test } from "vitest";

import { enPeriodo, nombreArchivo, reporteACsv, textoDeValor } from "./reportesService";
import { detectarIntencion } from "./asesorService";

describe("reportes", () => {
  test("el periodo incluye ambos extremos y usa el día local", () => {
    expect(enPeriodo("2026-12-01T07:00", "2026-12-01", "2026-12-31")).toBe(true);
    expect(enPeriodo("2026-12-31", "2026-12-01", "2026-12-31")).toBe(true);
    expect(enPeriodo("2026-11-30T23:00", "2026-12-01", "")).toBe(false);
    expect(enPeriodo("2027-01-01", "", "2026-12-31")).toBe(false);
    expect(enPeriodo("cualquier cosa", "", "")).toBe(true);
  });

  test("convierte los valores capturados en texto legible", () => {
    expect(textoDeValor({ latitude: 4.6097, longitude: -74.0817, accuracy: 8 })).toBe("4.60970, -74.08170");
    expect(textoDeValor({ dataUrl: "data:image/png;base64,AAA" })).toBe("Imagen adjunta");
    expect(textoDeValor(["Aftosa", "Brucelosis"])).toBe("Aftosa, Brucelosis");
    expect(textoDeValor(true)).toBe("Sí");
    expect(textoDeValor("2026-12-05")).toBe(new Date(2026, 11, 5).toLocaleDateString("es-CO"));
  });

  test("el CSV abre en Excel: BOM, punto y coma y comillas escapadas", () => {
    const csv = reporteACsv({ columnas: ["Nombre", "Nota"], filas: [["Vaca; 1", 'dijo "hola"']] });
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1).split("\r\n")).toEqual(["Nombre;Nota", '"Vaca; 1";"dijo ""hola"""']);
  });

  test("el nombre del archivo no lleva tildes ni espacios", () => {
    expect(nombreArchivo({ titulo: "Registros de campo", finca: "Finca El Paraíso" })).toMatch(/^registros-de-campo-finca-el-paraiso-\d{4}-\d{2}-\d{2}\.csv$/);
  });
});

describe("asesor", () => {
  test("reconoce la intención de la consulta", () => {
    expect(detectarIntencion("¿Qué tareas están vencidas?")).toBe("vencidas");
    expect(detectarIntencion("alertas criticas")).toBe("alertas");
    expect(detectarIntencion("¿Cómo van los objetivos?")).toBe("objetivos");
    expect(detectarIntencion("¿Quién tiene más carga?")).toBe("recursos");
    expect(detectarIntencion("peso del hato")).toBe("peso");
    expect(detectarIntencion("hola")).toBe("resumen");
  });
});

describe("preguntas del dataset al asesor", () => {
  test("las tres preguntas de prueba tienen su propia respuesta", () => {
    expect(detectarIntencion("¿Qué animales requieren atención?")).toBe("atencion");
    expect(detectarIntencion("¿Qué vacunas están pendientes?")).toBe("vacunas");
    expect(detectarIntencion("¿Cuál es la producción promedio?")).toBe("produccion");
    expect(detectarIntencion("vacunas vencidas")).toBe("vacunas");
  });
});
