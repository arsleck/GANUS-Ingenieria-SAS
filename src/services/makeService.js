import {
    getPublishedFieldEngineTemplates,
} from "./fieldEngineService";
import {
    createFieldEngineResponse,
} from "./fieldEngineResponseService";

import {

    createRoutine,

    createWorkOrder,

    ORDER_TRANSITIONS,
    ROUTINE_TRANSITIONS,
    ORDER_STATUS,
    ROUTINE_STATUS,
} from "../constants/makeConstants";

import {
    getPublishedTemplateById,
    getFieldEngineAssetTypes,
} from "./fieldEngineService";

import { registrarEvento } from "./knowledgeEngineService";
import { obtenerActivos } from "./activosService";
import { obtenerOrganizacion } from "./organizationStorageService";
import { obtenerLotes } from "./loteService";
import { validateResourceAssignment, getResourceById } from "./resourcePlanningService";
import { crearEventoCalendario, actualizarEventoCalendario } from "./calendarService";


/* ==========================================================
   MAKE SERVICE
   ========================================================== */

const STORAGE_KEYS = {

    routines: "ganus_make_routines",

    workOrders: "ganus_make_work_orders",

};

/* ==========================================================
   STORAGE
   ========================================================== */

const readStorage = (key, fallback) => {

    try {

        const value = localStorage.getItem(key);

        if (!value) {

            localStorage.setItem(
                key,
                JSON.stringify(fallback)
            );

            return fallback;

        }

        return JSON.parse(value);

    } catch (error) {

        console.error(
            `MAKE no pudo leer ${key}`,
            error
        );

        return fallback;

    }

};

const writeStorage = (key, value) => {

    localStorage.setItem(
        key,
        JSON.stringify(value)
    );

    window.dispatchEvent(
        new Event("make-updated")
    );

    return value;

};

/* ==========================================================
   RUTINAS
   ========================================================== */

export const getMakeRoutines = () =>

    readStorage(
        STORAGE_KEYS.routines,
        []
    );

export const saveMakeRoutine = (routine) => {

    const routines =
        getMakeRoutines();

    const exists = routines.some(

        item => item.id === routine.id

    );

    const updatedRoutine = {

        ...routine,

        updatedAt:
            new Date().toISOString(),

    };

    const next = exists

        ? routines.map(item =>

              item.id === routine.id

                  ? updatedRoutine

                  : item

          )

        : [

              updatedRoutine,

              ...routines,

          ];

    writeStorage(STORAGE_KEYS.routines, next);

    if (updatedRoutine.schedule?.startDate) {
        try {
            if (updatedRoutine.calendarEventId) {
                actualizarEventoCalendario(updatedRoutine.calendarEventId, {
                    titulo: updatedRoutine.name || "Rutina GANUS",
                    descripcion: updatedRoutine.description || "Rutina programada desde MAKE.",
                    fecha: updatedRoutine.schedule.startDate,
                    horaInicio: updatedRoutine.schedule.time || "",
                    prioridad: updatedRoutine.priority || "Media",
                    estado: updatedRoutine.status || "draft",
                    origen: "make-routine",
                });
            } else {
                const event = crearEventoCalendario({
                    titulo: updatedRoutine.name || "Rutina GANUS",
                    descripcion: updatedRoutine.description || "Rutina programada desde MAKE.",
                    fecha: updatedRoutine.schedule.startDate,
                    horaInicio: updatedRoutine.schedule.time || "",
                    prioridad: updatedRoutine.priority || "Media",
                    estado: updatedRoutine.status || "draft",
                    origen: "make-routine",
                });
                updatedRoutine.calendarEventId = event.id;
                localStorage.setItem(STORAGE_KEYS.routines, JSON.stringify(next.map((item) => item.id === updatedRoutine.id ? updatedRoutine : item)));
            }
        } catch (calendarError) {
            console.warn("No fue posible sincronizar el calendario de la rutina:", calendarError);
        }
    }

    return updatedRoutine;

};

export const deleteMakeRoutine = (

    routineId

) => {

    const routines =
        getMakeRoutines();

    writeStorage(

        STORAGE_KEYS.routines,

        routines.filter(

            routine =>

                routine.id !== routineId

        )

    );

};

/* ==========================================================
   CONSULTAR RUTINA
========================================================== */

export const getRoutineById = (routineId) => {

    return getMakeRoutines().find(

        routine => routine.id === routineId

    ) || null;

};

/* ==========================================================
   ACTUALIZAR RUTINA
========================================================== */

export const updateRoutine = (

    routineId,

    changes

) => {

    const routine =

        getRoutineById(routineId);

    if (!routine) {

        throw new Error(

            "La rutina no existe."

        );

    }

    return saveMakeRoutine({

        ...routine,

        ...changes,

        updatedAt: new Date().toISOString(),

    });

};

/* ==========================================================
   CAMBIAR ESTADO
========================================================== */

export const changeRoutineStatus = (

    routineId,

    status

) => {

    const routine = getRoutineById(routineId);

    if (!routine) {
        throw new Error("La rutina no existe.");
    }

    const currentStatus = routine.status || ROUTINE_STATUS.DRAFT;
    const allowed = ROUTINE_TRANSITIONS[currentStatus] || [];

    if (!allowed.includes(status)) {
        throw new Error(`No es posible pasar una rutina de ${currentStatus} a ${status}.`);
    }

    return updateRoutine(routineId, { status });
};

/* ==========================================================
   ORDENES
   ========================================================== */

export const getWorkOrders = () =>

    

    readStorage(

        STORAGE_KEYS.workOrders,

        []

    );

    /* ==========================================================
   FILTRAR ÓRDENES DE TRABAJO
========================================================== */

export const getFilteredWorkOrders = (

    filters = {}

) => {

    const {

        status,

        priority,

        routineId,

        operator,

    } = filters;

    return getWorkOrders().filter(order => {

        if (

            status &&

            order.status !== status

        ) {

            return false;

        }

        if (

            priority &&

            order.priority !== priority

        ) {

            return false;

        }

        if (

            routineId &&

            order.routineId !== routineId

        ) {

            return false;

        }

        if (operator) {
            const assignedIds = (order.assignedOperators || [])
                .map((item) => (typeof item === "object" ? item.id : item))
                .filter(Boolean)
                .map(String);

            if (!assignedIds.includes(String(operator))) {
                return false;
            }
        }

        if (filters.search) {
            const search = String(filters.search).trim().toLowerCase();
            const haystack = `${order.routineName || ""} ${order.templateName || ""} ${order.code || ""}`.toLowerCase();
            if (search && !haystack.includes(search)) {
                return false;
            }
        }

        return true;

    });

};

/* ==========================================================
   RESUMEN DE ÓRDENES
========================================================== */

export const getWorkOrdersSummary = () => {

    const orders =

        getWorkOrders();

    return {

        total:

            orders.length,

        pending:

            orders.filter(

                order =>

                    order.status === "pending"

            ).length,

        assigned:

            orders.filter(

                order =>

                    order.status === "assigned"

            ).length,

        scheduled:

            orders.filter(

                order =>

                    order.status === "scheduled"

            ).length,

        inProgress:

            orders.filter(

                order =>

                    order.status === "in_progress"

            ).length,

        paused:

            orders.filter(

                order =>

                    order.status === "paused"

            ).length,

        completed:

            orders.filter(

                order =>

                    order.status === "completed"

            ).length,

        cancelled:

            orders.filter(

                order =>

                    order.status === "cancelled"

            ).length,

    };

};

export const saveWorkOrders = (

    orders

) =>

    writeStorage(

        STORAGE_KEYS.workOrders,

        orders

    );

/* ==========================================================
   PLANTILLAS DISPONIBLES
   ========================================================== */

export const getAvailableTemplates = () =>

    getPublishedFieldEngineTemplates();

    /* ==========================================================
   METADATA DE PLANTILLA
========================================================== */

export const getTemplateMetadata = (template) => {

    if (!template) {

        return null;

    }

    const totalSections =

        template.sections?.length || 0;

    const totalFields =

        template.sections?.reduce(

            (total, section) =>

                total +

                (section.fields?.length || 0),

            0

        ) || 0;

    return {

        id: template.id,

        name: template.name,

        description: template.description,

        version: template.version,

        state: template.state,

        consumerModule:

            template.consumerModule ||

            "No definido",

        contextType:

            template.contextType ||

            "-",

        contextValue:

            template.contextValue ||

            "-",

        totalSections,

        totalFields,

        createdAt:

            template.createdAt,

        updatedAt:

            template.updatedAt,

        publishedAt:

            template.publishedAt,

    };

};

/* ==========================================================
   CREAR RUTINA DESDE UNA PLANTILLA
========================================================== */

export const createRoutineFromTemplate = (
    templateId,
    configuration = {}
) => {

    const templates =
        getPublishedFieldEngineTemplates();

    const template =
        templates.find(
            item => item.id === templateId
        );

    if (!template) {

        throw new Error(
            "La plantilla seleccionada no existe o no está publicada."
        );

    }

    const routine =
        createRoutine();

    routine.name =
        configuration.name ||
        template.name;

    routine.description =
        configuration.description ||
        template.description ||
        "";

    routine.templateId =
        template.id;

    routine.templateName =
        template.name;

    /*
    ===========================================
    CONTEXTO HEREDADO DEL FIELD ENGINE
    ===========================================
    */

    const organization = obtenerOrganizacion();
    const process = organization.processes?.find((item) => String(item.id) === String(template.processId));
    const activity = organization.activityTypes?.find((item) => String(item.id) === String(template.activityTypeId));
    const farm = organization.farms?.find((item) => String(item.id) === String(template.farmId));
    const assetTypes = getFieldEngineAssetTypes();

    routine.consumerModule = template.consumerModule || "";
    routine.processId = template.processId || "";
    routine.processName = process?.name || "";
    routine.activityTypeId = template.activityTypeId || "";
    routine.activityTypeName = activity?.name || "";
    routine.assetTypeId = template.assetTypeId || "";
    routine.assetTypeName = assetTypes.find((item) => String(item.id) === String(template.assetTypeId))?.name || "";
    routine.farmId = template.farmId || "";
    routine.farmName = farm?.nombre || farm?.name || "";
    routine.contextKeys = template.contextKeys || [];
    routine.searchKeys = template.searchKeys || [];
    routine.contextType = template.contextType || "Finca / contexto general";
    routine.contextValue = template.contextValue || "";

    /*
    ===========================================
    CONFIGURACIÓN DE NEGOCIO
    ===========================================
    */

    routine.priority =
        configuration.priority ||
        "medium";

    routine.status =
        configuration.status ||
        "draft";

    routine.scope =
        configuration.scope ||
        routine.scope;

    routine.schedule =
        configuration.schedule ||
        routine.schedule;

    routine.operators =
        configuration.operators ||
        [];

    /*
    ===========================================
    GUARDAR
    ===========================================
    */

    saveMakeRoutine(
        routine
    );

    return routine;

};


/* ==========================================================
   DASHBOARD
   ========================================================== */

export const getMakeDashboard = () => {

    const routines =
        getMakeRoutines();

    const orders =
        getWorkOrders();

    return {

        totalRoutines:
            routines.length,

        activeRoutines:

            routines.filter(

                routine =>

                    routine.status ===
                    "active"

            ).length,

        pausedRoutines:

            routines.filter(

                routine =>

                    routine.status ===
                    "paused"

            ).length,

        totalOrders:
            orders.length,

        pendingOrders:

            orders.filter(

                order =>

                    order.status ===
                    "pending"

            ).length,

        inProgressOrders:

            orders.filter(

                order =>

                    order.status ===
                    "in_progress"

            ).length,

        completedOrders:

            orders.filter(

                order =>

                    order.status ===
                    "completed"

            ).length,

        templates:

            getPublishedFieldEngineTemplates(),

        routines,

        orders,

    };

};

/* ==========================================================
   VALIDAR RUTINA
========================================================== */

export const validateRoutine = (routine) => {

    const errors = [];

    if (!routine.templateId && !routine.template?.id) {

        errors.push("Debe seleccionar una plantilla.");

    }

    if (!routine.scope || !routine.scope.scopeType) {

        errors.push("Debe configurar un tipo de alcance.");

    } else if (routine.scope.scopeType === "sample") {

        const percentage = Number(routine.scope.percentage);
        if (!Number.isFinite(percentage) || percentage < 1 || percentage > 100) {
            errors.push("El porcentaje de muestra debe estar entre 1 y 100.");
        }

    } else if (routine.scope.scopeType === "range") {

        const start = Number(routine.scope.rangeStart);
        const end = Number(routine.scope.rangeEnd);
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start) {
            errors.push("El rango de ejecución no es válido.");
        }
    }

    if (

        !routine.operators ||

        routine.operators.length === 0

    ) {

        errors.push(

            "Debe asignar al menos un operador."

        );

    }

    if (

        !routine.schedule ||

        !routine.schedule.frequency ||

        !routine.schedule.startDate

    ) {

        errors.push(

            "Debe definir la fecha de inicio y la programación."

        );

    }

    return {

        valid: errors.length === 0,

        errors,

    };

};

export const closeRoutine = (routineId) => {
    const routine = getRoutineById(routineId);
    if (!routine) throw new Error("La rutina no existe.");
    const openOrders = getWorkOrders().filter((order) => order.routineId === routineId && ["pending", "assigned", "scheduled", "in_progress", "paused"].includes(order.status));
    if (openOrders.length) throw new Error(`La rutina tiene ${openOrders.length} orden(es) todavía abiertas.`);
    return changeRoutineStatus(routineId, "finished");
};

/* ==========================================================
   PREVISUALIZAR POBLACIÓN OBJETIVO
========================================================== */
export const getRoutinePopulationPreview = (routineOrId) => {
    const routine = typeof routineOrId === "string"
        ? getRoutineById(routineOrId)
        : routineOrId;

    if (!routine) {
        return {
            eligible: 0,
            target: 0,
            percentage: null,
            dates: 0,
            estimatedOrders: 0,
            assets: [],
        };
    }

    const scope = routine.scope || {};
    let targets = obtenerActivos().filter((asset) => asset.estado !== "Inactivo");

    if (scope.farmId) {
        const organization = obtenerOrganizacion();
        const farm = (organization.farms || []).find((item) => String(item.id) === String(scope.farmId));
        if (farm) {
            const farmName = farm.nombre || farm.name || "";
            targets = targets.filter((asset) =>
                String(asset.fincaId || "") === String(farm.id)
                || String(asset.finca || "").trim().toLowerCase() === String(farmName).trim().toLowerCase()
            );
        }
    }

    if (scope.lotId) {
        const lot = obtenerLotes().find((item) => String(item.id) === String(scope.lotId));
        if (lot) {
            targets = targets.filter((asset) =>
                String(asset.loteId || asset.lotId || "") === String(lot.id)
                || String(asset.ubicacion || "").trim().toLowerCase() === String(lot.name || "").trim().toLowerCase()
            );
        }
    }

    const eligible = targets.length;
    let percentage = null;

    if (scope.scopeType === "sample") {
        percentage = Math.min(Math.max(Number(scope.percentage || 100), 1), 100);
        const quantity = eligible === 0 ? 0 : Math.max(1, Math.ceil(eligible * percentage / 100));
        targets = targets.slice(0, quantity);
    } else if (scope.scopeType === "range") {
        const start = Math.max(0, Number(scope.rangeStart || 0));
        const end = Math.max(start, Number(scope.rangeEnd || eligible));
        targets = targets.slice(start, end);
    }

    const schedule = routine.schedule || {};
    let dates = 0;
    if (schedule.startDate) {
        const first = new Date(`${schedule.startDate}T00:00:00`);
        const last = new Date(`${schedule.endDate || schedule.startDate}T23:59:59`);
        const frequency = Math.max(1, Number(schedule.frequency) || 1);
        const unit = schedule.unit || "days";
        const maxExecutions = Number(schedule.maxExecutions || 0) > 0 ? Number(schedule.maxExecutions) : Infinity;
        let cursor = new Date(first);
        while (cursor <= last && dates < maxExecutions) {
            const dayDiff = Math.floor((cursor - first) / 86400000);
            const monthDiff = (cursor.getFullYear() - first.getFullYear()) * 12 + (cursor.getMonth() - first.getMonth());
            const yearDiff = cursor.getFullYear() - first.getFullYear();
            const matches = unit === "weeks"
                ? Math.floor(dayDiff / 7) % frequency === 0
                : unit === "months"
                    ? cursor.getDate() === first.getDate() && monthDiff % frequency === 0
                    : unit === "years"
                        ? cursor.getDate() === first.getDate() && cursor.getMonth() === first.getMonth() && yearDiff % frequency === 0
                        : dayDiff % frequency === 0;
            const weekday = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][cursor.getDay()];
            const weekdayMatches = !(schedule.specificDays || []).length || schedule.specificDays.includes(weekday);
            if (matches && weekdayMatches) dates += 1;
            cursor.setDate(cursor.getDate() + 1);
        }
    }

    dates = Math.max(dates, schedule.startDate ? 1 : 0);

    return {
        eligible,
        target: targets.length,
        percentage,
        dates,
        estimatedOrders: targets.length * dates,
        assets: targets.slice(0, 12),
    };
};

/* ==========================================================
   GENERAR ORDEN DE TRABAJO
========================================================== */

export const generateWorkOrder = (

    routineId,
    overrides = {}

) => {

    const routine =

        getRoutineById(routineId);

    if (!routine) {

        throw new Error(

            "La rutina seleccionada no existe."

        );

    }

    /*
==========================================
VALIDACIONES DE NEGOCIO
==========================================
*/

const validation = validateRoutine(routine);

if (!validation.valid) {

    throw new Error(

        validation.errors.join("\n")

    );

}

if (

    routine.status !== "active"

) {

    throw new Error(

        "Solo las rutinas activas pueden generar órdenes de trabajo."

    );

}

if (

    !routine.templateId

) {

    throw new Error(

        "La rutina no tiene una plantilla asociada."

    );

}

if (

    !routine.schedule?.startDate

) {

    throw new Error(

        "Debe existir una fecha programada."

    );

}

    const order =

        createWorkOrder();

    const selectedDate = overrides.plannedDate || routine.schedule?.startDate || "";
    const selectedTime = overrides.plannedTime || routine.schedule?.time || "";
    const selectedOperatorId = overrides.operatorId || routine.operators?.[0]?.id || "";

    if (selectedOperatorId && selectedDate && overrides.skipResourceValidation !== true) {
        const resource = getResourceById(selectedOperatorId);
        if (resource) {
            const validation = validateResourceAssignment({
                resourceId: resource.id,
                date: selectedDate,
                start: selectedTime,
                end: overrides.plannedEndTime || "",
            });
            if (!validation.valid) {
                throw new Error(validation.reason);
            }
        }
    }

    /*
    ==========================================
    HERENCIA DE LA RUTINA
    ==========================================
    */

    order.routineId =

        routine.id;

    order.routineName =

        routine.name;

    order.templateId =

        routine.templateId;

    order.templateName =

        routine.templateName;

    order.consumerModule =

        routine.consumerModule;

    order.contextType =

        routine.contextType;

    order.contextValue = routine.contextValue;
    order.contextKeys = routine.contextKeys || [];
    order.searchKeys = routine.searchKeys || [];

    order.priority =

        routine.priority;

    /*
    ==========================================
    OPERADORES
    ==========================================
    */

    const operatorSelection = overrides.operatorId
        ? (routine.operators || []).find((operator) => String(operator.id) === String(overrides.operatorId)) || getResourceById(overrides.operatorId)
        : null;

    order.assignedOperators = operatorSelection
        ? [{
            id: operatorSelection.id,
            nombre: operatorSelection.nombre || operatorSelection.name,
            rol: operatorSelection.rol || operatorSelection.role,
          }]
        : (routine.operators || []).map((operator) => ({
            id: operator.id,
            nombre: operator.nombre,
            rol: operator.rol,
          }));

    /*
    ==========================================
    PROGRAMACIÓN
    ==========================================
    */

    order.plannedDate = selectedDate;

    order.plannedTime = selectedTime;
    order.plannedEndTime = overrides.plannedEndTime || "";
    order.contextTargetId = overrides.contextTargetId || routine.contextValue || "";

    if (order.plannedDate) {

        order.status = ORDER_STATUS.SCHEDULED;

    }

       /*
==========================================
EJECUCIÓN
==========================================
*/

order.execution = {

    startedAt: null,

    finishedAt: null,

    lastSavedAt: null,

    completedBy: null,

    progress: 0,

    responses: {},

}; 

    /*
    ==========================================
    HISTORIAL
    ==========================================
    */

    order.history = [];

order.history.push({

    id: crypto.randomUUID(),

    action: "created",

    date: new Date().toISOString(),

    description:
        "Orden creada desde MAKE."

});

    /*
    ==========================================
    GUARDAR
    ==========================================
    */

    const orders =

        getWorkOrders();

    saveWorkOrders([

        order,

        ...orders,

    ]);

    /*
    ==========================================
    ACTUALIZAR ESTADÍSTICAS
    ==========================================
    */

    updateRoutine(

        routine.id,

        {

            statistics: {

                ...routine.statistics,

                totalOrders:

                    (routine.statistics

                        ?.totalOrders || 0) + 1,

                pendingOrders:

                    (routine.statistics

                        ?.pendingOrders || 0) + (order.status === ORDER_STATUS.PENDING ? 1 : 0),

            },

        }

    );

    registrarEvento({
  tipo: "ORDEN_CREADA",
  ordenId: order.id,
  codigo: order.code,
  rutina: order.routineName,
  plantilla: order.templateName,
  activo: order.contextValue,
  prioridad: order.priority,
});


    return order;

};

/* ==========================================================
   GENERAR ÓRDENES POR RUTINA Y ALCANCE
========================================================== */
export const generateWorkOrdersForRoutine = (routineId, options = {}) => {
    const routine = getRoutineById(routineId);
    if (!routine) throw new Error("La rutina seleccionada no existe.");
    const validation = validateRoutine(routine);
    if (!validation.valid) throw new Error(validation.errors.join("\n"));
    if (routine.status !== "active") throw new Error("Solo las rutinas activas pueden generar órdenes.");

    const assets = obtenerActivos().filter((asset) => asset.estado !== "Inactivo");
    const scope = routine.scope || {};
    let targets = assets;

    if (scope.farmId) {
        const organization = obtenerOrganizacion();
        const farm = (organization.farms || []).find((item) => String(item.id) === String(scope.farmId));
        if (farm) targets = targets.filter((asset) =>
            String(asset.fincaId || "") === String(farm.id)
            || String(asset.finca || "").trim().toLowerCase() === String(farm.name || "").trim().toLowerCase()
        );
    }
    if (scope.lotId) {
        const lot = obtenerLotes().find((item) => String(item.id) === String(scope.lotId));
        if (lot) targets = targets.filter((asset) =>
            String(asset.loteId || asset.lotId || "") === String(lot.id)
            || String(asset.ubicacion || "").trim().toLowerCase() === String(lot.name || "").trim().toLowerCase()
        );
    }

    if (scope.scopeType === "sample") {
        const percentage = Number(scope.percentage || scope.samplePercentage || 100);
        const quantity = Math.max(1, Math.ceil(targets.length * Math.min(Math.max(percentage, 0), 100) / 100));
        targets = targets.slice(0, quantity);
    } else if (scope.scopeType === "range") {
        const start = Math.max(0, Number(scope.rangeStart || 0));
        const end = Math.max(start, Number(scope.rangeEnd || targets.length));
        targets = targets.slice(start, end);
    }

    if (!targets.length) {
        targets = routine.contextType === "Finca" && routine.farmId
            ? [{ id: routine.farmId, nombre: routine.farmName || routine.contextValue || "Finca" }]
            : [{ id: "GENERAL", nombre: routine.contextValue || "Contexto general" }];
    }

    const schedule = routine.schedule || {};
    const firstDate = options.plannedDate || schedule.startDate;
    const lastDate = schedule.endDate || firstDate;
    const frequency = Math.max(1, Number(schedule.frequency) || 1);
    const unit = schedule.unit || "days";
    const configuredMaxExecutions = Number(options.maxExecutions || schedule.maxExecutions || 0);
    const maxExecutions = configuredMaxExecutions > 0 ? configuredMaxExecutions : Infinity;
    const dates = [];
    let cursor = new Date(`${firstDate}T00:00:00`);
    const endCursor = new Date(`${lastDate}T23:59:59`);

    while (cursor <= endCursor && dates.length < maxExecutions) {
        const dayDiff = Math.floor((cursor - new Date(`${firstDate}T00:00:00`)) / 86400000);
        const monthDiff = (cursor.getFullYear() - new Date(`${firstDate}T00:00:00`).getFullYear()) * 12 + cursor.getMonth() - new Date(`${firstDate}T00:00:00`).getMonth();
        const yearDiff = cursor.getFullYear() - new Date(`${firstDate}T00:00:00`).getFullYear();
        const matches = unit === "weeks"
            ? dayDiff >= 0 && Math.floor(dayDiff / 7) % frequency === 0
            : unit === "months"
                ? cursor.getDate() === new Date(`${firstDate}T00:00:00`).getDate() && monthDiff % frequency === 0
                : unit === "years"
                    ? cursor.getDate() === new Date(`${firstDate}T00:00:00`).getDate() && cursor.getMonth() === new Date(`${firstDate}T00:00:00`).getMonth() && yearDiff % frequency === 0
                    : dayDiff % frequency === 0;
        const weekday = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][cursor.getDay()];
        const weekdayMatches = !(schedule.specificDays || []).length || schedule.specificDays.includes(weekday);
        if (matches && weekdayMatches) dates.push(cursor.toISOString().slice(0, 10));
        cursor.setDate(cursor.getDate() + 1);
    }

    if (!dates.length) dates.push(firstDate);

    const configuredMaxTargets = Number(options.maxTargets || 0);
    const selectedTargets = configuredMaxTargets > 0 ? targets.slice(0, configuredMaxTargets) : targets;
    const operators = (routine.operators || []).filter(Boolean);
    const created = [];
    let assignmentIndex = 0;
    for (const date of dates) {
        for (const target of selectedTargets) {
            const operator = options.operatorId
                ? operators.find((item) => String(item.id) === String(options.operatorId)) || getResourceById(options.operatorId)
                : operators.length ? operators[assignmentIndex % operators.length] : null;
            const order = generateWorkOrder(routineId, {
                plannedDate: date,
                plannedTime: options.plannedTime || schedule.time,
                plannedEndTime: options.plannedEndTime || "",
                operatorId: operator?.id || "",
                skipResourceValidation: options.skipResourceValidation === true,
                contextTargetId: target.id,
            });
            order.contextTargetName = target.nombre || target.name || target.codigo || target.id;
            const orders = getWorkOrders();
            saveWorkOrders(orders.map((item) => item.id === order.id ? order : item));
            created.push(order);
            assignmentIndex += 1;
        }
    }

    updateRoutine(routineId, {
        statistics: {
            ...(getRoutineById(routineId)?.statistics || {}),
            totalOrders: getWorkOrders().filter((order) => order.routineId === routineId).length,
            pendingOrders: getWorkOrders().filter((order) => order.routineId === routineId && ["pending", "scheduled", "assigned"].includes(order.status)).length,
            completedOrders: getWorkOrders().filter((order) => order.routineId === routineId && ["completed", "closed"].includes(order.status)).length,
            cancelledOrders: getWorkOrders().filter((order) => order.routineId === routineId && ["cancelled", "expired"].includes(order.status)).length,
        },
    });
    return created;
};

/* ==========================================================
   CAMBIAR ESTADO DE UNA ORDEN
========================================================== */

export const changeWorkOrderStatus = (

    orderId,

    newStatus

) => {

    const orders =

        getWorkOrders();

    const order =

        orders.find(

            item => item.id === orderId

        );

    if (!order) {

        throw new Error(

            "La orden no existe."

        );

    }

    /*
==========================================
VALIDAR TRANSICIÓN
==========================================
*/

const allowedTransitions =

    ORDER_TRANSITIONS[

        order.status

    ] || [];

if (

    !allowedTransitions.includes(

        newStatus

    )

) {

    throw new Error(

        `No es posible cambiar una orden desde "${order.status}" hacia "${newStatus}".`

    );

}

    const updatedOrder = {

        ...order,

        status: newStatus,

        updatedAt:

            new Date().toISOString(),

        history: [

            ...(order.history || []),

            {

                id: crypto.randomUUID(),

                action: "status-change",

                status: newStatus,

                date: new Date().toISOString(),

            },

        ],

    };

    saveWorkOrders(

        orders.map(item =>

            item.id === orderId

                ? updatedOrder

                : item

        )

    );

    return updatedOrder;

};

/* ==========================================================
   INICIAR EJECUCIÓN DE UNA ORDEN
========================================================== */

export const startWorkOrder = (orderId) => {

    const orders = getWorkOrders();

    const order = orders.find(
        item => item.id === orderId
    );

    if (!order) {
        throw new Error("La orden no existe.");
    }

    /*
    ==========================================
    SI YA ESTÁ EN EJECUCIÓN
    NO HACER NADA
    ==========================================
    */

    if (order.status === "in_progress") {
        return order;
    }

    /*
    ==========================================
    CREAR CONTEXTO DE EJECUCIÓN
    ==========================================
    */

    if (!order.execution) {

        order.execution = {

            startedAt: null,
            finishedAt: null,
            lastSavedAt: null,
            completedBy: null,
            progress: 0,
            responses: {},

        };

    }

    /*
    ==========================================
    FECHA DE INICIO
    ==========================================
    */

    if (!order.execution.startedAt) {

        order.execution.startedAt =
            new Date().toISOString();
          order.history = order.history || [];
           order.history.push({

    id: crypto.randomUUID(),

    action: "started",

    date: new Date().toISOString(),

    description: "La ejecución de la orden fue iniciada."

}); 
    }

    /*
    ==========================================
    GUARDAR EJECUCIÓN
    ==========================================
    */

    saveWorkOrders(

        orders.map(item =>

            item.id === orderId

                ? order

                : item

        )

    );

    /*
    ==========================================
    CAMBIAR ESTADO
    ==========================================
    */

    const updatedOrder = changeWorkOrderStatus(
    orderId,
    "in_progress"
);

registrarEvento({
    tipo: "ORDEN_INICIADA",
    ordenId: updatedOrder.id,
    codigo: updatedOrder.code,
    rutina: updatedOrder.routineName,
    plantilla: updatedOrder.templateName,
    activo: updatedOrder.contextValue,
    responsable: updatedOrder.assignedOperators,
    prioridad: updatedOrder.priority,
    fecha: new Date().toISOString(),
});

return updatedOrder;

};



export const pauseWorkOrder = (orderId) => {

    const orders = getWorkOrders();

    const order = orders.find(
        item => item.id === orderId
    );

    if (!order) {
        throw new Error("La orden no existe.");
    }

    if (order.status === "paused") {
        return order;
    }

    const updatedOrder = changeWorkOrderStatus(
    orderId,
    "paused"
);

registrarEvento({
    tipo: "ORDEN_PAUSADA",
    ordenId: updatedOrder.id,
    codigo: updatedOrder.code,
    rutina: updatedOrder.routineName,
    plantilla: updatedOrder.templateName,
    activo: updatedOrder.contextValue,
    responsable: updatedOrder.assignedOperators,
    prioridad: updatedOrder.priority,
    fecha: new Date().toISOString(),
});

return updatedOrder;

};

export const resumeWorkOrder = (orderId) => {

    const orders = getWorkOrders();

    const order = orders.find(
        item => item.id === orderId
    );

    if (!order) {
        throw new Error("La orden no existe.");
    }

    if (order.status === "in_progress") {
        return order;
    }

    return changeWorkOrderStatus(
        orderId,
        "in_progress"
    );

};

/* ==========================================================
   GUARDAR AVANCE DE LA ORDEN
========================================================== */

export const saveWorkOrderExecution = (

    orderId,

    responses,

    progress = 0

) => {

    const orders = getWorkOrders();

    const updatedOrders = orders.map(order => {

        if (order.id !== orderId) {

            return order;

        }

        return {

            ...order,

            history: [

    ...(order.history || []),

    {

        id: crypto.randomUUID(),

        action: "saved",

        date: new Date().toISOString(),

        description:
            "Se guardó el progreso de la ejecución."

    }

],

            execution: {

                ...order.execution,

                responses,

                progress,

                lastSavedAt:

                    new Date().toISOString(),

            },

        };

    });

    saveWorkOrders(updatedOrders);

};

/* ==========================================================
   FINALIZAR ORDEN
========================================================== */

export const finishWorkOrderExecution = (
    orderId,
    responses,
    completedBy = null
) => {

    const orders = getWorkOrders();

    const updatedOrders = orders.map((order) => {

        if (order.id !== orderId) {
            return order;
        }

        const template = getPublishedTemplateById(
            order.templateId
        );

        let fieldEngineResponse = null;

        if (template) {

            fieldEngineResponse =
                createFieldEngineResponse({

                    template,

                    values: responses,

                    context: {

                        primaryAsset:
                            order.contextValue || null,

                        secondaryAsset: null,

                        responsible:
                            order.assignedOperators || null,

                        location: null,

                        eventDate:
                            new Date().toISOString(),

                        recordCode:
                            order.id,

                    },

                });

        }

        return {

            ...order,

history: [

    ...(order.history || []),

    {

        id: crypto.randomUUID(),

        action: "completed",

        date: new Date().toISOString(),

        description:
            "La orden fue finalizada."

    }

],

            execution: {

                ...order.execution,

                responses,

                progress: 100,

                completedBy,

                finishedAt:
                    new Date().toISOString(),

                lastSavedAt:
                    new Date().toISOString(),

                fieldEngineResponseId:
                    fieldEngineResponse?.id || null,

            },

        };

    });

    

    saveWorkOrders(updatedOrders);

const completedOrder = changeWorkOrderStatus(
    orderId,
    "completed"
);

const routine = completedOrder.routineId ? getRoutineById(completedOrder.routineId) : null;
if (routine) {
    const routineOrders = getWorkOrders().filter((order) => order.routineId === routine.id);
    const pendingOrders = routineOrders.filter((order) => !["completed", "closed", "cancelled", "expired"].includes(order.status));
    updateRoutine(routine.id, {
        statistics: {
            ...(routine.statistics || {}),
            totalOrders: routineOrders.length,
            pendingOrders: pendingOrders.length,
            completedOrders: routineOrders.filter((order) => order.status === "completed").length,
            cancelledOrders: routineOrders.filter((order) => ["cancelled", "expired"].includes(order.status)).length,
        },
    });
}


registrarEvento({
    tipo: "ORDEN_FINALIZADA",
    ordenId: completedOrder.id,
    codigo: completedOrder.code,
    rutina: completedOrder.routineName,
    plantilla: completedOrder.templateName,
    activo: completedOrder.contextValue,
    responsable: completedOrder.assignedOperators,
    prioridad: completedOrder.priority,
    fecha: completedOrder.execution?.finishedAt,
});


return completedOrder;

};

