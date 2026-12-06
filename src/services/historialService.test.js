import { describe, expect, test } from "vitest";

import { activosIniciales } from "../data/activos";
import { actividadesDataset, produccionLecheDataset } from "../data/historialDataset";
import { estadoVacunas, produccionPromedio, vacunasVencidas } from "./historialService";

const animales = activosIniciales.filter((activo) => activo.categoria === "Animal");

describe("historial del dataset de pruebas", () => {
  test("carga las actividades y la producción con el ID del activo en GANUS", () => {
    expect(actividadesDataset).toHaveLength(180);
    expect(produccionLecheDataset).toHaveLength(360);
    const ids = new Set(animales.map((activo) => activo.id));
    expect([...actividadesDataset, ...produccionLecheDataset].every((registro) => ids.has(registro.activoId))).toBe(true);
  });
});

describe("vacunas", () => {
  test("la aftosa vence a los 180 días y la brucelosis al año", () => {
    const estado = estadoVacunas(animales, { hoy: new Date(2026, 11, 5), respuestas: [] });
    const aftosa = estado.find((item) => item.activoId === "ACT-001" && item.vacuna === "Aftosa");
    const brucelosis = estado.find((item) => item.activoId === "ACT-001" && item.vacuna === "Brucelosis");
    expect(aftosa).toMatchObject({ fecha: "2026-01-15", vence: "2026-07-14", vencida: true });
    expect(brucelosis).toMatchObject({ vence: "2027-01-15", vencida: false });
  });

  test("una vacunación registrada en campo renueva la vigencia", () => {
    const respuestas = [{
      templateName: "Vacunación",
      createdAt: "2026-12-01T09:00:00",
      context: { primaryAsset: { id: "ACT-001" } },
      values: { vacuna: "Aftosa", fecha: "2026-12-01", proxima_dosis: "2027-05-30" },
    }];
    const vencidas = vacunasVencidas(animales, { hoy: new Date(2026, 11, 5), respuestas });
    expect(vencidas.some((item) => item.activoId === "ACT-001")).toBe(false);
    expect(vencidas.filter((item) => item.vacuna === "Aftosa")).toHaveLength(animales.length - 1);
  });
});

describe("producción de leche", () => {
  test("calcula el promedio por animal y día del dataset (I003)", () => {
    const produccion = produccionPromedio(animales, { respuestas: [] });
    expect(produccion.promedio).toBeCloseTo(14.5);
    expect(produccion).toMatchObject({ registros: 360, desde: "2026-01-01", hasta: "2026-01-30" });
    expect(produccion.porAnimal[0]).toMatchObject({ promedio: 9 });
    expect(produccion.porAnimal[0].activo.nombre).toBe("Vaca 1");
  });

  test("sin animales en ordeño no hay producción", () => {
    expect(produccionPromedio([], { respuestas: [] })).toBeNull();
  });
});
