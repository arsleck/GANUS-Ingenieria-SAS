import { describe, expect, test } from "vitest";

import { camposDeIdentidad, precargarValores, valoresDelMomento } from "./precargaService";

const plantilla = {
  sections: [{
    fields: [
      { key: "animal", prefillFrom: "nombre", type: "short-text" },
      { key: "rfid", prefillFrom: "rfid", type: "short-text" },
      { key: "peso_anterior", prefillFrom: "peso", type: "number" },
      { key: "peso_actual", prefillFrom: "", type: "number" },
    ],
  }],
};

describe("precargaService · identidad del activo", () => {
  test("bloquea solo los campos de identidad que llegaron precargados", () => {
    const activo = { id: "a1", nombre: "Vaca 1", codigo: "GAN-0001", peso: 410, identificadores: [] };
    const valores = precargarValores(plantilla, activo);
    expect(valores.animal).toBe("Vaca 1");
    // Sin RFID registrado el campo queda libre; el peso previo no es identidad.
    expect(camposDeIdentidad(plantilla, valores)).toEqual(["animal"]);
  });
});

describe("precargaService · momento de la captura", () => {
  test("completa fecha y hora con el momento del registro", () => {
    const formulario = { sections: [{ fields: [{ key: "fecha", type: "date" }, { key: "hora", type: "datetime" }, { key: "nacimiento", type: "date", prefillFrom: "fechaNacimiento" }] }] };
    const valores = valoresDelMomento(formulario, new Date(2026, 11, 5, 9, 7));
    expect(valores).toEqual({ fecha: "2026-12-05", hora: "2026-12-05T09:07" });
  });
});
