import { obtenerUsuarios } from "./organizationService";
import { obtenerTareas } from "./tareasService";
import { obtenerActividades } from "./actividadesService/actividadesService";

const DEFAULT_CAPACITY_HOURS = 8;

const parseMinutes = (value) => {
  if (!value) return 60;
  const [hours, minutes] = String(value).split(":").map(Number);
  if (Number.isNaN(hours)) return 60;
  return Math.max(15, hours * 60 + (Number(minutes) || 0));
};

const durationMinutes = (start, end, fallback = 60) => {
  if (!start || !end) return fallback;
  const startMinutes = parseMinutes(start);
  const endMinutes = parseMinutes(end);
  return Math.max(15, endMinutes - startMinutes);
};

const getAssignedIds = (item) =>
  [
    item?.responsableId,
    item?.operatorId,
    item?.assignedOperatorId,
    ...(item?.assignedOperators || []).map((operator) => operator?.id),
  ]
    .filter((value) => value !== undefined && value !== null && value !== "")
    .map(String);

const getWorkOrdersLocal = () => {
  try {
    return JSON.parse(localStorage.getItem("ganus_make_work_orders") || "[]");
  } catch {
    return [];
  }
};

const saveWorkOrdersLocal = (orders) => {
  localStorage.setItem("ganus_make_work_orders", JSON.stringify(orders));
  window.dispatchEvent(new Event("make-updated"));
};

const getResourceCatalog = () =>
  obtenerUsuarios().map((user) => ({
    id: String(user.id),
    name: user.nombre,
    role: user.rol,
    status: user.estado,
    capacityHours: Number(user.capacityHours) || DEFAULT_CAPACITY_HOURS,
  }));

const normalizeDate = (value) => String(value || "").slice(0, 10);

export const getPlanningResources = () => getResourceCatalog();

export const getResourceById = (resourceId) =>
  getResourceCatalog().find((resource) => String(resource.id) === String(resourceId)) || null;

export const getResourceLoad = (resourceId, date) => {
  const target = normalizeDate(date);
  const resource = getResourceById(resourceId);
  if (!resource || !target) {
    return {
      resourceId: String(resourceId),
      date: target,
      usedMinutes: 0,
      capacityMinutes: DEFAULT_CAPACITY_HOURS * 60,
      utilization: 0,
      items: [],
      conflicts: [],
    };
  }

  const items = [];

  obtenerTareas().forEach((task) => {
    if (normalizeDate(task.fechaProgramada || task.fechaVencimiento) !== target) return;
    if (!getAssignedIds(task).includes(String(resourceId))) return;
    items.push({
      id: `task-${task.id}`,
      type: "tarea",
      title: task.titulo || "Tarea",
      start: task.horaInicio,
      end: task.horaFin,
      minutes: durationMinutes(task.horaInicio, task.horaFin),
      status: task.estado,
    });
  });

  obtenerActividades().forEach((activity) => {
    if (normalizeDate(activity.fechaProgramada || activity.fecha) !== target) return;
    if (!getAssignedIds(activity).includes(String(resourceId))) return;
    items.push({
      id: `activity-${activity.id}`,
      type: "actividad",
      title: activity.actividad || "Actividad",
      start: activity.horaInicio,
      end: activity.horaFin,
      minutes: durationMinutes(activity.horaInicio, activity.horaFin),
      status: activity.estado,
    });
  });

  getWorkOrdersLocal().forEach((order) => {
    if (normalizeDate(order.plannedDate) !== target) return;
    if (!getAssignedIds(order).includes(String(resourceId))) return;
    items.push({
      id: `order-${order.id}`,
      type: "orden",
      title: order.routineName || "Orden de trabajo",
      start: order.plannedTime,
      end: order.plannedEndTime,
      minutes: durationMinutes(order.plannedTime, order.plannedEndTime),
      status: order.status,
    });
  });

  const usedMinutes = items.reduce((total, item) => total + item.minutes, 0);
  const capacityMinutes = resource.capacityHours * 60;
  const utilization = capacityMinutes > 0 ? Math.round((usedMinutes / capacityMinutes) * 100) : 0;

  const timedItems = items
    .filter((item) => item.start)
    .sort((a, b) => parseMinutes(a.start) - parseMinutes(b.start));
  const conflicts = [];
  timedItems.forEach((current, index) => {
    // La lista está ordenada por inicio: solo hay cruce si el
    // siguiente empieza antes de que termine el actual.
    const currentEnd = parseMinutes(current.end || current.start) + (current.end ? 0 : 60);
    timedItems.slice(index + 1).forEach((next) => {
      const nextStart = parseMinutes(next.start);
      if (nextStart < currentEnd) {
        conflicts.push({ current, next });
      }
    });
  });

  if (utilization > 100) {
    conflicts.push({ type: "capacity", message: "La carga supera la capacidad diaria del recurso." });
  }

  return {
    resourceId: String(resource.id),
    date: target,
    usedMinutes,
    capacityMinutes,
    utilization,
    items,
    conflicts,
  };
};

export const getResourceLoadSummary = (date) =>
  getResourceCatalog().map((resource) => getResourceLoad(resource.id, date));

export const validateResourceAssignment = ({ resourceId, date, start, end, minutes = null }) => {
  const load = getResourceLoad(resourceId, date);
  const additionalMinutes = minutes || durationMinutes(start, end);
  const availableMinutes = load.capacityMinutes - load.usedMinutes;
  const projected = load.usedMinutes + additionalMinutes;
  return {
    valid: projected <= load.capacityMinutes && load.conflicts.length === 0,
    availableMinutes: Math.max(0, availableMinutes),
    projectedMinutes: projected,
    load,
    reason:
      projected > load.capacityMinutes
        ? "La asignación supera la capacidad diaria del recurso."
        : load.conflicts.length > 0
          ? "El recurso tiene conflictos de horario en la fecha seleccionada."
          : "Recurso disponible.",
  };
};

export const assignOperatorToOrder = (orderId, resourceId) => {
  const resource = getResourceById(resourceId);
  if (!resource) throw new Error("El recurso seleccionado no existe.");

  const orders = getWorkOrdersLocal();
  const order = orders.find((item) => item.id === orderId);
  if (!order) throw new Error("La orden no existe.");

  const validation = validateResourceAssignment({
    resourceId: resource.id,
    date: order.plannedDate,
    start: order.plannedTime,
    end: order.plannedEndTime,
  });

  if (!validation.valid) throw new Error(validation.reason);

  const assignedOperators = (order.assignedOperators || []).filter(
    (operator) => String(operator.id) !== String(resource.id)
  );

  assignedOperators.push({
    id: resource.id,
    nombre: resource.name,
    rol: resource.role,
  });

  const updated = orders.map((item) =>
    item.id === orderId
      ? {
          ...item,
          assignedOperators,
          status: item.status === "pending" ? "assigned" : item.status,
          updatedAt: new Date().toISOString(),
        }
      : item
  );

  saveWorkOrdersLocal(updated);
  return updated.find((item) => item.id === orderId);
};
