/**
 * Pruebas de la API con una base PostgreSQL en memoria (PGlite):
 * mismo SQL que en Neon, sin conexión a la nube.
 *
 * Uso: npm run test:api
 */
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

import { crearApp } from "../app.js";
import { migrar } from "../db/esquema.js";
import { fusionarTareas } from "../sync/colecciones.js";

let servidor;
let base;
const CLAVE = "clave-de-prueba";

async function llamar(ruta, { metodo = "GET", cuerpo, clave = CLAVE } = {}) {
  const respuesta = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: { "Content-Type": "application/json", ...(clave ? { "x-ganus-clave": clave } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  return { estado: respuesta.status, datos: await respuesta.json() };
}

const enviar = (dispositivo, registros) => llamar("/api/sync/enviar", { metodo: "POST", cuerpo: { dispositivo, registros } });

const vaca = {
  id: "ACT-001",
  codigo: "GAN-0001",
  nombre: "Vaca 1",
  dominio: "Biológico",
  tipo: "Bovino",
  finca: "Finca El Paraíso",
  estado: "Activo",
  tipoIdentificador: "RFID",
  identificador: "985000000001",
  identificadores: [{ tipo: "Chapeta", valor: "GT-00001" }],
};

const tarea = {
  id: "T-1",
  codigo: "TAR-0001",
  nombre: "Pesaje",
  tipo: "Masiva",
  estado: "Disponible para campo",
  prioridad: "Alta",
  finca: "Finca El Paraíso",
  recursoId: "USR-0002",
  formularioId: "FE-TPL-01",
  fechaInicio: "2026-12-04T07:00",
  fechaFin: "2026-12-04T10:00",
  poblacion: ["ACT-001", "ACT-002"],
  ejecuciones: {},
  historial: [{ fecha: "2026-12-04T06:00:00.000Z", accion: "Disponible para campo" }],
};

before(async () => {
  const pg = new PGlite();
  const db = { consultar: async (texto, parametros = []) => (await pg.query(texto, parametros)).rows };
  await migrar(db);
  const app = crearApp({ db, claveApi: CLAVE });
  await new Promise((resolver) => { servidor = app.listen(0, resolver); });
  base = `http://localhost:${servidor.address().port}`;
});

after(() => servidor?.close());

describe("API GANUS", () => {
  test("salud responde sin clave y reporta la base conectada", async () => {
    const { estado, datos } = await llamar("/api/salud", { clave: null });
    assert.equal(estado, 200);
    assert.equal(datos.baseDeDatos, "conectada");
    assert.equal(datos.requiereClave, true);
  });

  test("rechaza peticiones sin la clave del dispositivo", async () => {
    const { estado } = await llamar("/api/sync/cambios", { clave: "otra" });
    assert.equal(estado, 401);
  });

  test("guarda activos y permite buscarlos por cualquier identificador", async () => {
    const { estado, datos } = await enviar({ id: "web", nombre: "Navegador" }, [
      { coleccion: "activos", id: vaca.id, actualizado: "2026-12-04T08:00:00.000Z", datos: vaca },
    ]);
    assert.equal(estado, 200);
    assert.equal(datos.recibidos, 1);

    for (const clave of ["985000000001", "gt-00001", "GAN-0001"]) {
      const busqueda = await llamar(`/api/activos/buscar?clave=${encodeURIComponent(clave)}`);
      assert.equal(busqueda.estado, 200, clave);
      assert.equal(busqueda.datos.id, "ACT-001");
    }
    assert.equal((await llamar("/api/activos/buscar?clave=NO-EXISTE")).estado, 404);
  });

  test("otro dispositivo descarga los cambios y pagina con el cursor", async () => {
    await enviar({ id: "web" }, [
      { coleccion: "tareas", id: tarea.id, actualizado: "2026-12-04T08:01:00.000Z", datos: tarea },
      { coleccion: "alertas", id: 7, actualizado: "2026-12-04T08:02:00.000Z", datos: { id: 7, tipoAlerta: "SANIDAD", prioridad: "Alta", estado: "Pendiente", activoId: "ACT-001" } },
    ]);

    const primera = await llamar("/api/sync/cambios?limite=2");
    assert.equal(primera.datos.cambios.length, 2);
    assert.equal(primera.datos.hayMas, true);

    const segunda = await llamar(`/api/sync/cambios?limite=2&desde=${encodeURIComponent(primera.datos.cursor)}`);
    assert.equal(segunda.datos.hayMas, false);
    const ids = [...primera.datos.cambios, ...segunda.datos.cambios].map((c) => `${c.coleccion}/${c.id}`);
    assert.deepEqual(ids.sort(), ["activos/ACT-001", "alertas/7", "tareas/T-1"]);

    const sinNovedades = await llamar(`/api/sync/cambios?desde=${encodeURIComponent(segunda.datos.cursor)}`);
    assert.equal(sinNovedades.datos.cambios.length, 0);
  });

  test("una versión más antigua no reemplaza a la más reciente", async () => {
    const { datos } = await enviar({ id: "movil-2" }, [
      { coleccion: "alertas", id: 7, actualizado: "2026-12-04T07:00:00.000Z", datos: { id: 7, estado: "Vieja" } },
    ]);
    assert.equal(datos.aplicados[0].datos.estado, "Pendiente");
  });

  test("las capturas de dos dispositivos sobre la misma tarea se suman", async () => {
    await enviar({ id: "movil-1" }, [{
      coleccion: "tareas", id: "T-1", actualizado: "2026-12-04T09:00:00.000Z",
      datos: { ...tarea, estado: "En ejecución", ejecuciones: { "ACT-001": { respuestaId: "R1" } } },
    }]);
    const { datos } = await enviar({ id: "movil-2" }, [{
      coleccion: "tareas", id: "T-1", actualizado: "2026-12-04T09:05:00.000Z",
      datos: { ...tarea, estado: "En ejecución", ejecuciones: { "ACT-002": { respuestaId: "R2" } } },
    }]);
    const final = datos.aplicados[0].datos;
    assert.deepEqual(Object.keys(final.ejecuciones).sort(), ["ACT-001", "ACT-002"]);
    assert.equal(final.estado, "Completada");
  });

  test("el resumen cuenta registros, dispositivos y cumplimiento por finca", async () => {
    const { datos } = await llamar("/api/resumen");
    assert.equal(datos.conteos.activos, 1);
    assert.equal(datos.conteos.tareas, 1);
    assert.equal(datos.dispositivos.length, 3);
    assert.equal(Number(datos.cumplimiento[0].completadas), 1);
  });

  test("sincroniza usuarios solo con la contraseña cifrada", async () => {
    const usuario = { id: "USR-9", usuario: "operario1", nombre: "Operario 1", rol: "Operador", estado: "Activo", passwordHash: "pbkdf2-sha256$30000$aa$bb" };
    const plano = await enviar({ id: "web" }, [{ coleccion: "usuarios", id: "USR-9", actualizado: "2026-12-04T10:00:00.000Z", datos: { ...usuario, password: "123456" } }]);
    assert.equal(plano.estado, 400);

    const { estado } = await enviar({ id: "web" }, [{ coleccion: "usuarios", id: "USR-9", actualizado: "2026-12-04T10:00:00.000Z", datos: usuario }]);
    assert.equal(estado, 200);
    const { datos } = await llamar("/api/sync/cambios");
    const recibido = datos.cambios.find((c) => c.coleccion === "usuarios");
    assert.equal(recibido.datos.passwordHash, usuario.passwordHash);
    assert.equal((await llamar("/api/resumen")).datos.conteos.usuarios, 1);
  });

  test("los catálogos comparten tabla sin mezclar sus registros", async () => {
    await enviar({ id: "web" }, [
      { coleccion: "fincas", id: 1, actualizado: "2026-12-04T10:00:00.000Z", datos: { id: 1, nombre: "Finca El Paraíso" } },
      { coleccion: "grupos", id: 1, actualizado: "2026-12-04T10:00:00.000Z", datos: { id: 1, name: "Grupo Andino", active: true } },
    ]);
    const { datos } = await llamar("/api/sync/cambios");
    const finca = datos.cambios.find((c) => c.coleccion === "fincas" && c.id === "1");
    const grupo = datos.cambios.find((c) => c.coleccion === "grupos" && c.id === "1");
    assert.equal(finca.datos.nombre, "Finca El Paraíso");
    assert.equal(grupo.datos.name, "Grupo Andino");
  });

  test("una eliminación llega a los demás dispositivos y gana la más reciente", async () => {
    const { datos: inicio } = await llamar("/api/sync/cambios");
    // Una eliminación más antigua que la última edición no gana.
    const vieja = await enviar({ id: "movil-2" }, [{ coleccion: "alertas", id: 7, actualizado: "2026-12-04T07:30:00.000Z", eliminado: true }]);
    assert.equal(vieja.datos.aplicados[0].eliminado, undefined);

    const { datos } = await enviar({ id: "web" }, [{ coleccion: "activos", id: "ACT-001", actualizado: "2026-12-04T11:00:00.000Z", eliminado: true }]);
    assert.equal(datos.aplicados[0].eliminado, true);

    const cambios = await llamar(`/api/sync/cambios?desde=${encodeURIComponent(inicio.cursor)}`);
    assert.deepEqual(cambios.datos.cambios.map((c) => [c.coleccion, c.id, c.eliminado]), [["activos", "ACT-001", true]]);
    assert.equal((await llamar("/api/activos/buscar?clave=GAN-0001")).estado, 404);
    assert.equal((await llamar("/api/resumen")).datos.conteos.activos, 0);

    // Editarlo después de la eliminación lo recupera.
    const vuelve = await enviar({ id: "movil-1" }, [{ coleccion: "activos", id: "ACT-001", actualizado: "2026-12-04T12:00:00.000Z", datos: vaca }]);
    assert.equal(vuelve.datos.aplicados[0].datos.id, "ACT-001");
    assert.equal((await llamar("/api/activos/buscar?clave=GAN-0001")).estado, 200);
  });

  test("rechaza colecciones desconocidas", async () => {
    const { estado } = await enviar({ id: "web" }, [{ coleccion: "contrasenas", id: 1, actualizado: new Date().toISOString(), datos: {} }]);
    assert.equal(estado, 400);
  });
});

describe("fusión de tareas", () => {
  test("conserva el historial de ambas versiones sin duplicados", () => {
    const a = { ...tarea, historial: [{ fecha: "1", accion: "A" }, { fecha: "2", accion: "B" }] };
    const b = { ...tarea, historial: [{ fecha: "2", accion: "B" }, { fecha: "3", accion: "C" }] };
    assert.deepEqual(fusionarTareas(a, b, true).historial.map((h) => h.accion), ["A", "B", "C"]);
  });

  test("con capturas de otro dispositivo la tarea pasa a 'En ejecución'", () => {
    const enCampo = { ...tarea, estado: "En ejecución", ejecuciones: { "ACT-001": {} } };
    const editadaEnOficina = { ...tarea, prioridad: "Crítica", estado: "Disponible para campo", ejecuciones: {} };
    const final = fusionarTareas(enCampo, editadaEnOficina, true);
    assert.equal(final.prioridad, "Crítica");
    assert.equal(final.estado, "En ejecución");
    assert.deepEqual(Object.keys(final.ejecuciones), ["ACT-001"]);
  });

  test("no reabre una tarea cancelada", () => {
    const cancelada = { ...tarea, estado: "Cancelada", ejecuciones: { "ACT-001": {}, "ACT-002": {} } };
    assert.equal(fusionarTareas(cancelada, cancelada, true).estado, "Cancelada");
  });
});

describe("preparación de la API", () => {
  test("aplica la preparación una sola vez, antes de la primera petición de datos", async () => {
    const pg = new PGlite();
    const db = { consultar: async (texto, parametros = []) => (await pg.query(texto, parametros)).rows };
    let veces = 0;
    const app = crearApp({ db, claveApi: "", preparar: async () => { veces += 1; await migrar(db); } });
    const servidorPrueba = await new Promise((resolver) => { const s = app.listen(0, () => resolver(s)); });
    const url = `http://localhost:${servidorPrueba.address().port}`;
    try {
      const [a, b] = await Promise.all([fetch(`${url}/api/resumen`), fetch(`${url}/api/resumen`)]);
      assert.equal(a.status, 200);
      assert.equal(b.status, 200);
      assert.equal(veces, 1);
    } finally {
      servidorPrueba.close();
    }
  });
});
