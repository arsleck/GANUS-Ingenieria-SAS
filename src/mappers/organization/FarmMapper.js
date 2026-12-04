/**
 * Mapper de Finca.
 * El código es interno y se genera automáticamente con secuencia.
 */

const nextSequentialCode = (items = [], prefix = "FIN") => {
  const numbers = items
    .map((item) => String(item.code ?? item.codigo ?? "").match(/(\d+)$/)?.[1])
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `${prefix}-${String(next).padStart(4, "0")}`;
};

export function toDomain(datosFormulario, grupoId, existingFarms = []) {
  return {
    id: crypto.randomUUID(),
    code: nextSequentialCode(existingFarms),
    name: datosFormulario.nombre.trim(),
    organizationGroupId: grupoId,
    address: {
      direccion: datosFormulario.direccion?.trim() ?? "",
      municipio: datosFormulario.municipio.trim(),
      departamento: datosFormulario.departamento.trim(),
    },
    coordinates: {
      latitud: datosFormulario.latitud ? Number(datosFormulario.latitud) : null,
      longitud: datosFormulario.longitud ? Number(datosFormulario.longitud) : null,
    },
    businessProfile: {
      negocio: datosFormulario.negocio?.trim() ?? "",
      sector: datosFormulario.sector?.trim() ?? "",
      industria: datosFormulario.industria?.trim() ?? "",
    },
    active: datosFormulario.estado === "Activo",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function toViewModel(finca, grupoNombre = "") {
  return {
    id: finca.id,
    codigo: finca.code ?? "",
    nombre: finca.name,
    grupoEmpresarial: grupoNombre,
    direccion: finca.address?.direccion ?? "",
    municipio: finca.address?.municipio ?? "",
    departamento: finca.address?.departamento ?? "",
    latitud: finca.coordinates?.latitud ?? "",
    longitud: finca.coordinates?.longitud ?? "",
    negocio: finca.businessProfile?.negocio ?? "",
    sector: finca.businessProfile?.sector ?? "",
    industria: finca.businessProfile?.industria ?? finca.businessProfile?.industry ?? "",
    estado: finca.active ? "Activo" : "Inactivo",
  };
}
