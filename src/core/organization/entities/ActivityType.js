/**
 * GANUS Enterprise Platform
 * Core Empresarial
 * Dominio: Organización
 */

export class ActivityType {
  constructor({
    id,
    code,
    name,
    processId,
    processIds = [],
    description = "",
    active = true,
  }) {
    if (!id) throw new Error("El id es obligatorio.");
    if (!code) throw new Error("El código es obligatorio.");
    if (!name) throw new Error("El nombre es obligatorio.");
    // Una actividad puede relacionarse con uno o varios procesos (OR-06).
    const procesos = processIds.length ? processIds : [processId].filter(Boolean);
    if (!procesos.length) throw new Error("Debe pertenecer al menos a un proceso.");

    this.id = id;
    this.code = code;
    this.name = name;
    this.processIds = procesos;
    this.processId = procesos[0];
    this.description = description;
    this.active = active;
  }

  activate() {
    this.active = true;
  }

  deactivate() {
    this.active = false;
  }
}