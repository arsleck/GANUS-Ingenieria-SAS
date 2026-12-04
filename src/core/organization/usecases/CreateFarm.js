export class CreateFarm {
  execute(farm) {
    if (!farm) throw new Error("La información de la finca es obligatoria.");
    if (!farm.name?.trim()) throw new Error("El nombre de la finca es obligatorio.");
    return {
      ...farm,
      id: farm.id || crypto.randomUUID(),
      active: farm.active ?? true,
      createdAt: farm.createdAt || new Date(),
      updatedAt: new Date(),
    };
  }
}
