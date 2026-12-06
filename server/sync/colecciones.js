/**
 * Colecciones que se sincronizan entre dispositivos y la tabla
 * donde vive cada una. `columnas` extrae del registro de la app
 * los campos tipados de la tabla; el registro completo se guarda
 * en `datos`.
 */

const texto = (valor) => (valor === undefined || valor === null || valor === "" ? null : String(valor));
const fecha = (valor) => {
  if (!valor) return null;
  const date = new Date(valor);
  return Number.isNaN(date.getTime()) ? null : valor;
};
const idDe = (referencia) => texto(referencia && typeof referencia === "object" ? referencia.id : referencia);

/**
 * Identificadores del activo: el principal (RFID, chapeta...),
 * los adicionales y el código GANUS. Alimentan la tabla
 * identificador_activo para buscar un activo por cualquiera.
 */
export function identificadoresDe(activo) {
  const lista = [
    { tipo: activo.tipoIdentificador, valor: activo.identificador },
    ...(Array.isArray(activo.identificadores) ? activo.identificadores : []),
    { tipo: "Código GANUS", valor: activo.codigo },
  ];
  const vistos = new Set();
  return lista
    .map(({ tipo, valor }) => ({ tipo: texto(tipo), valor: texto(valor) }))
    .filter(({ tipo, valor }) => {
      const clave = `${tipo}|${valor}`;
      if (!tipo || !valor || vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    });
}

/**
 * Catálogos de Organización y configuración del cliente. Comparten
 * la tabla "configuracion"; la columna "coleccion" los distingue.
 */
export const CATALOGOS = [
  "grupos", "fincas", "roles", "procesos", "tiposActividad",
  "ciclosVida", "perfilesNegocio", "reglasAlerta", "indicadores",
  "objetivosEstrategicos", "reglasNegocio",
];

const catalogo = (nombre) => ({
  tabla: "configuracion",
  id: "registro_id",
  discriminador: nombre,
  columnas: (r) => ({
    nombre: texto(r.nombre ?? r.name),
    estado: texto(r.estado ?? (typeof r.active === "boolean" ? (r.active ? "Activo" : "Inactivo") : null)),
  }),
});

export const COLECCIONES = {
  activos: {
    tabla: "activo",
    id: "activo_id",
    columnas: (a) => ({
      codigo: texto(a.codigo),
      nombre: texto(a.nombre),
      finca: texto(a.finca),
      dominio: texto(a.dominio),
      tipo: texto(a.tipo),
      estado: texto(a.estado),
    }),
  },
  formularios: {
    tabla: "formulario",
    id: "formulario_id",
    columnas: (f) => ({
      codigo: texto(f.code),
      nombre: texto(f.name),
      version: Number.isInteger(f.version) ? f.version : null,
      estado: texto(f.status),
    }),
  },
  tareas: {
    tabla: "tarea",
    id: "tarea_id",
    columnas: (t) => ({
      codigo: texto(t.codigo),
      nombre: texto(t.nombre),
      tipo: texto(t.tipo),
      estado: texto(t.estado),
      prioridad: texto(t.prioridad),
      finca: texto(t.finca),
      recurso_id: texto(t.recursoId),
      formulario_id: texto(t.formularioId),
      fecha_inicio: fecha(t.fechaInicio),
      fecha_fin: fecha(t.fechaFin),
    }),
    fusionar: fusionarTareas,
  },
  capturas: {
    tabla: "captura",
    id: "captura_id",
    columnas: (c) => ({
      formulario_id: texto(c.templateId),
      codigo_registro: texto(c.context?.recordCode),
      activo_id: idDe(c.context?.primaryAsset),
      finca: texto(c.context?.farm),
      fecha_evento: fecha(c.context?.eventDate),
    }),
  },
  alertas: {
    tabla: "alerta",
    id: "alerta_id",
    columnas: (a) => ({
      tipo: texto(a.tipoAlerta),
      prioridad: texto(a.prioridad),
      estado: texto(a.estado),
      activo_id: texto(a.activoId),
      finca: texto(a.finca),
      tarea_id: texto(a.tareaGeneradaId),
    }),
  },
  usuarios: {
    tabla: "usuario",
    id: "usuario_id",
    columnas: (u) => ({
      usuario: texto(u.usuario),
      nombre: texto(u.nombre),
      correo: texto(u.correo),
      rol: texto(u.rol),
      finca: texto(u.finca),
      estado: texto(u.estado),
    }),
    // Nunca se acepta una contraseña en texto plano.
    validar: (u) => {
      if ("password" in u) throw Object.assign(new Error("Los usuarios deben enviar la contraseña cifrada."), { estado: 400 });
    },
  },
  ...Object.fromEntries(CATALOGOS.map((nombre) => [nombre, catalogo(nombre)])),
};

/**
 * Dos dispositivos pueden registrar capturas de la misma tarea
 * (por ejemplo el operario en campo y el supervisor). Gana la
 * versión más reciente, pero las ejecuciones se suman: ninguna
 * captura se pierde. El estado se recalcula con la suma: con
 * capturas no puede seguir "Disponible"; si cubren toda la
 * población, la tarea queda completada.
 */
export function fusionarTareas(existente, entrante, entranteEsMasReciente) {
  const base = entranteEsMasReciente ? entrante : existente;
  const ejecuciones = { ...(existente.ejecuciones ?? {}), ...(entrante.ejecuciones ?? {}) };
  const claveHistorial = (entrada) => `${entrada.fecha}|${entrada.accion}`;
  const historial = [...(existente.historial ?? []), ...(entrante.historial ?? [])]
    .filter((entrada, indice, todas) => todas.findIndex((otra) => claveHistorial(otra) === claveHistorial(entrada)) === indice)
    .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const fusionada = { ...base, ejecuciones, historial };
  const poblacion = fusionada.poblacion ?? [];
  const cubierta = poblacion.length > 0 && poblacion.every((id) => ejecuciones[id]);
  if (!["Completada", "Cancelada"].includes(fusionada.estado)) {
    if (cubierta) fusionada.estado = "Completada";
    else if (Object.keys(ejecuciones).length && ["Programada", "Disponible para campo"].includes(fusionada.estado)) fusionada.estado = "En ejecución";
  }
  return fusionada;
}
