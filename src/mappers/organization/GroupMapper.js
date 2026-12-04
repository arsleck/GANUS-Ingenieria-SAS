/**
 * Mapper de Grupo Empresarial.
 * Los códigos visibles son internos y se generan automáticamente con secuencia.
 */

const nextSequentialCode = (items = [], prefix = "GRP") => {
  const numbers = items
    .map((item) => String(item.code ?? item.codigo ?? "").match(/(\d+)$/)?.[1])
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);

  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `${prefix}-${String(next).padStart(4, "0")}`;
};

export function toDomain(datosFormulario, existingGroups = []) {
  return {
    id: crypto.randomUUID(),
    code: nextSequentialCode(existingGroups),
    name: datosFormulario.nombre.trim(),
    description: datosFormulario.descripcion?.trim() || "",
    active: datosFormulario.estado === "Activo",
    businessProfile: {
      sector: "",
      industry: "",
      businessType: "",
      productionModel: "",
      description: "",
      strategicObjectives: [],
      active: true,
    },
    farms: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function toViewModel(grupoDominio) {
  return {
    id: grupoDominio.id,
    codigo: grupoDominio.code ?? "",
    nombre: grupoDominio.name,
    descripcion: grupoDominio.description,
    sector: grupoDominio.businessProfile?.sector ?? "",
    industria: grupoDominio.businessProfile?.industry ?? "",
    tipoNegocio: grupoDominio.businessProfile?.businessType ?? "",
    modeloProduccion: grupoDominio.businessProfile?.productionModel ?? "",
    estado: grupoDominio.active ? "Activo" : "Inactivo",
    fincas: grupoDominio.farms?.length ?? 0,
  };
}
