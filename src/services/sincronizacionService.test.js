import { describe, expect, test, vi } from "vitest";

import "./sincronizacionService";

const ediciones = () => JSON.parse(localStorage.getItem("ganus_sync_ediciones") || "{}");
const esperar = () => new Promise((resolver) => setTimeout(resolver, 0));

describe("hora real de las ediciones", () => {
  test("anota la hora de los registros que cambian o se eliminan", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-04T08:00:00Z"));
    localStorage.setItem("ganus_activos", JSON.stringify([{ id: "A", nombre: "Vaca" }, { id: "B", nombre: "Toro" }]));
    await esperar();

    vi.setSystemTime(new Date("2026-12-04T09:30:00Z"));
    localStorage.setItem("ganus_activos", JSON.stringify([{ id: "A", nombre: "Vaca 1" }]));
    await esperar();
    vi.useRealTimers();

    expect(ediciones().activos).toEqual({ A: "2026-12-04T09:30:00.000Z", B: "2026-12-04T09:30:00.000Z" });
  });

  test("no anota nada si se guarda lo mismo", async () => {
    localStorage.setItem("ganus_alertas", JSON.stringify([{ id: 1 }]));
    await esperar();
    localStorage.removeItem("ganus_sync_ediciones");
    localStorage.setItem("ganus_alertas", JSON.stringify([{ id: 1 }]));
    await esperar();
    expect(ediciones()).toEqual({});
  });

  test("distingue los catálogos guardados dentro de Organización", async () => {
    localStorage.setItem("ganus_organization", JSON.stringify({ users: [{ id: "U1" }], farms: [{ id: 1 }] }));
    await esperar();
    localStorage.removeItem("ganus_sync_ediciones");
    localStorage.setItem("ganus_organization", JSON.stringify({ users: [{ id: "U1", rol: "Operador" }], farms: [{ id: 1 }] }));
    await esperar();
    expect(Object.keys(ediciones())).toEqual(["usuarios"]);
  });

  test("ignora las claves que no se sincronizan", async () => {
    localStorage.setItem("ganus_session", JSON.stringify({ id: 1 }));
    await esperar();
    expect(ediciones()).toEqual({});
  });
});
