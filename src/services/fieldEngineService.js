import {
  DEFAULT_CATALOGS,
  TEMPLATE_STATES,
  createTemplate,
} from "../constants/fieldEngineConstants";

import { obtenerOrganizacion } from "./organizationStorageService";
import { catalogosBase, plantillasBase } from "../data/formulariosBase";
import { obtenerFincas } from "./organizationService";

const STORAGE_KEYS = {
  templates: "ganus_field_engine_templates",
  catalogs: "ganus_field_engine_catalogs",
  assetTypes: "ganus_field_engine_asset_types",
  activityTypes: "ganus_field_engine_activity_types",
  seed: "ganus_field_engine_seed",
};

/** Versión de los formularios base; al cambiarla se agregan los nuevos. */
const SEED_VERSION = "1";

/**
 * Incorpora los 14 formularios GANUS y sus catálogos de opciones.
 * Solo agrega lo que falta: no sobrescribe plantillas o catálogos
 * que el cliente ya haya modificado.
 */
const sembrarFormulariosBase = () => {
  if (localStorage.getItem(STORAGE_KEYS.seed) === SEED_VERSION) return;
  const leer = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  };
  const agregarFaltantes = (actuales, base) => {
    const ids = new Set(actuales.map((item) => item.id));
    return [...actuales, ...structuredClone(base).filter((item) => !ids.has(item.id))];
  };
  const catalogos = leer(STORAGE_KEYS.catalogs, DEFAULT_CATALOGS);
  const plantillas = leer(STORAGE_KEYS.templates, []);
  localStorage.setItem(STORAGE_KEYS.catalogs, JSON.stringify(agregarFaltantes(Array.isArray(catalogos) ? catalogos : DEFAULT_CATALOGS, catalogosBase)));
  localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(agregarFaltantes(Array.isArray(plantillas) ? plantillas : [], plantillasBase)));
  localStorage.setItem(STORAGE_KEYS.seed, SEED_VERSION);
};

const DEFAULT_ASSET_TYPES = [
  {
    id: "asset-equipment",
    name: "Equipo",
    code: "EQU",
    description: "Equipos y recursos técnicos de la organización.",
    active: true,
  },
  {
    id: "asset-vehicle",
    name: "Vehículo",
    code: "VEH",
    description: "Vehículos y recursos de transporte.",
    active: true,
  },
  {
    id: "asset-infrastructure",
    name: "Infraestructura",
    code: "INF",
    description: "Infraestructura física administrada por la organización.",
    active: true,
  },
];

const DEFAULT_ACTIVITY_TYPES = [
  {
    id: "activity-inspection",
    name: "Inspección",
    code: "INS",
    description: "Verificación estructurada del estado de un activo o proceso.",
    active: true,
  },
  {
    id: "activity-maintenance",
    name: "Mantenimiento",
    code: "MAN",
    description: "Actividad de mantenimiento preventivo o correctivo.",
    active: true,
  },
  {
    id: "activity-control",
    name: "Control operativo",
    code: "CON",
    description: "Registro periódico de variables operativas.",
    active: true,
  },
];

const normalizeOrganizationActivityType = (item) => ({

    id: item.id,

    name: item.name,

    code: item.code ?? "",

    description: item.description ?? "",

    processId: item.processId ?? null,

    active:
        item.active ?? true,

});

const readStorage = (key, fallback) => {
  try {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }

    return JSON.parse(storedValue);
  } catch (error) {
    console.error(`Field Engine no pudo leer ${key}:`, error);
    return fallback;
  }
};


const nextInternalCode = (templates = []) => {
  const numbers = templates
    .map((item) => String(item?.code || "").match(/FE-(\d+)$/i)?.[1])
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
  return `FE-${String(next).padStart(4, "0")}`;
};

const buildContextMetadata = (template, sources = {}) => {
  const process = (sources.processes || []).find((item) => String(item.id) === String(template.processId));
  const activity = (sources.activityTypes || []).find((item) => String(item.id) === String(template.activityTypeId));
  const asset = (sources.assetTypes || []).find((item) => String(item.id) === String(template.assetTypeId));
  const farm = (sources.farms || []).find((item) => String(item.id) === String(template.farmId));
  if (asset) return { contextType: "Tipo de activo", contextValue: asset.name };
  if (activity) return { contextType: "Tipo de actividad", contextValue: activity.name };
  if (process) return { contextType: "Proceso", contextValue: process.name };
  if (farm) return { contextType: "Finca", contextValue: farm.name };
  return { contextType: "Finca / contexto general", contextValue: "" };
};

const normalizeTemplate = (template, templates = []) => {
  const next = {
    ...template,
    code: String(template?.code || "").trim() || nextInternalCode(templates),
    versionGroupId: template?.versionGroupId || template?.id || crypto.randomUUID(),
    name: String(template?.name || "Plantilla sin nombre"),
    description: String(template?.description || ""),
    sections: Array.isArray(template?.sections) ? template.sections : [],
    contextKeys: Array.isArray(template?.contextKeys) ? template.contextKeys : ["responsible", "eventDate", "recordCode"],
    searchKeys: Array.isArray(template?.searchKeys) ? template.searchKeys : ["ganusId"],
    schedule: template?.schedule || { enabled: false, startDate: "", frequency: 1, unit: "months", repeat: false, specificDays: [], endDate: "", maxExecutions: "" },
    history: Array.isArray(template?.history) ? template.history : [],
    processId: template?.processId || "",
    activityTypeId: template?.activityTypeId || "",
    assetTypeId: template?.assetTypeId || "",
    farmId: template?.farmId || "",
  };
  const metadata = buildContextMetadata(next, {
    processes: getFieldEngineProcessTypes(),
    activityTypes: getFieldEngineActivityTypes(),
    assetTypes: getFieldEngineAssetTypes(),
    farms: getFieldEngineFarms(),
  });
  return { ...next, contextType: metadata.contextType, contextValue: metadata.contextValue };
};

const writeStorage = (key, value) => {

    localStorage.setItem(
        key,
        JSON.stringify(value)
    );

    window.dispatchEvent(
        new Event("field-engine-updated")
    );

    return value;

};

export const getFieldEngineTemplates = () => {
  sembrarFormulariosBase();
  const raw = readStorage(STORAGE_KEYS.templates, []);
  if (!Array.isArray(raw)) return [];
  const normalized = [];
  for (const template of raw) {
    normalized.push(normalizeTemplate(template, normalized));
  }
  if (JSON.stringify(raw) !== JSON.stringify(normalized)) {
    localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(normalized));
  }
  return normalized;
};

export const getFieldEngineCatalogs = () => {
  sembrarFormulariosBase();
  return readStorage(STORAGE_KEYS.catalogs, DEFAULT_CATALOGS);
};

export const getFieldEngineAssetTypes = () =>
  readStorage(STORAGE_KEYS.assetTypes, DEFAULT_ASSET_TYPES);


export const getFieldEngineProcessTypes = () => {
  const organization = obtenerOrganizacion();
  return (organization.processes ?? []).map((process) => ({
    id: process.id,
    name: process.name,
    code: process.code ?? "",
    description: process.description ?? "",
    active: process.active ?? true,
  }));
};

export const getFieldEngineFarms = () =>
  obtenerFincas().map((farm) => ({
    id: farm.id,
    name: farm.nombre,
    code: farm.codigo ?? "",
    description: farm.descripcion ?? "",
    active: farm.estado !== "Inactivo",
  }));

export const getFieldEngineActivityTypes = () => {

    const activityTypes = readStorage(
        STORAGE_KEYS.activityTypes,
        DEFAULT_ACTIVITY_TYPES
    );

    const organization = obtenerOrganizacion();

  

    const organizationActivityTypes =
    (organization.activityTypes ?? []).map(
        normalizeOrganizationActivityType
    );   

    return [

    ...organizationActivityTypes,

    ...activityTypes.filter(
        (activity) =>
            !organizationActivityTypes.some(
                (item) => item.id === activity.id
            )
    ),

];

};

export const createFieldEngineTemplate = () => {
  const templates = getFieldEngineTemplates();
  const template = normalizeTemplate(
    { ...createTemplate(), code: nextInternalCode(templates) },
    templates
  );

  writeStorage(STORAGE_KEYS.templates, [template, ...templates]);

  return template;
};

export const saveFieldEngineTemplate = (template) => {
  if (!String(template?.name || "").trim()) {
    throw new Error("La plantilla debe tener un nombre antes de guardar.");
  }

  if (template.state === TEMPLATE_STATES.PUBLISHED) {
    throw new Error(
      "Una versión publicada no puede modificarse. Debe crear una nueva versión."
    );
  }

  const templates = getFieldEngineTemplates();

  const updatedTemplate = normalizeTemplate({
    ...template,
    updatedAt: new Date().toISOString(),
  }, templates);

  const exists = templates.some((item) => item.id === template.id);

  const nextTemplates = exists
    ? templates.map((item) =>
        item.id === template.id ? updatedTemplate : item
      )
    : [updatedTemplate, ...templates];

  writeStorage(STORAGE_KEYS.templates, nextTemplates);

  return updatedTemplate;
};

export const cloneFieldEngineTemplate = (templateId) => {
  const templates = getFieldEngineTemplates();
  const sourceTemplate = templates.find((item) => item.id === templateId);

  if (!sourceTemplate) {
    throw new Error("La plantilla seleccionada no existe.");
  }

  const clonedTemplate = {
    ...structuredClone(sourceTemplate),
    id: crypto.randomUUID(),
    versionGroupId: crypto.randomUUID(),
    code: nextInternalCode(templates),
    name: `${sourceTemplate.name} - Copia`,
    state: TEMPLATE_STATES.DRAFT,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedAt: null,
    history: [],
  };

  writeStorage(STORAGE_KEYS.templates, [
    clonedTemplate,
    ...templates,
  ]);

  return clonedTemplate;
};

export const createFieldEngineVersion = (templateId) => {
  const templates = getFieldEngineTemplates();
  const sourceTemplate = templates.find((item) => item.id === templateId);

  if (!sourceTemplate) {
    throw new Error("La plantilla seleccionada no existe.");
  }

  if (sourceTemplate.state !== TEMPLATE_STATES.PUBLISHED) {
    throw new Error("Las nuevas versiones deben partir de la última versión publicada.");
  }

  const newVersion = {
    ...structuredClone(sourceTemplate),
    id: crypto.randomUUID(),
    state: TEMPLATE_STATES.DRAFT,
    version: Number(sourceTemplate.version) + 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedAt: null,
    history: [
      ...(sourceTemplate.history || []),
      {
        id: crypto.randomUUID(),
        action: "version-created",
        version: Number(sourceTemplate.version) + 1,
        date: new Date().toISOString(),
      },
    ],
  };

  writeStorage(STORAGE_KEYS.templates, [
    newVersion,
    ...templates,
  ]);

  return newVersion;
};

export const publishFieldEngineTemplate = (templateId) => {
  const templates = getFieldEngineTemplates();
  const currentTemplate = templates.find((item) => item.id === templateId);

  if (!currentTemplate) {
    throw new Error("La plantilla seleccionada no existe.");
  }

  if (!currentTemplate.name.trim()) {
    throw new Error("La plantilla debe tener un nombre.");
  }

  const processes = getFieldEngineProcessTypes();
  const activities = getFieldEngineActivityTypes();
  const assetTypes = getFieldEngineAssetTypes();
  const farms = getFieldEngineFarms();
  if (currentTemplate.processId && !processes.some((item) => String(item.id) === String(currentTemplate.processId))) throw new Error("El proceso seleccionado ya no existe o está inactivo.");
  if (currentTemplate.activityTypeId && !activities.some((item) => String(item.id) === String(currentTemplate.activityTypeId))) throw new Error("El tipo de actividad seleccionado ya no existe o está inactivo.");
  if (currentTemplate.assetTypeId && !assetTypes.some((item) => String(item.id) === String(currentTemplate.assetTypeId))) throw new Error("El tipo de activo seleccionado ya no existe o está inactivo.");
  if (currentTemplate.farmId && !farms.some((item) => String(item.id) === String(currentTemplate.farmId))) throw new Error("La finca base seleccionada ya no existe o está inactiva.");

  if (!currentTemplate.contextKeys?.length) {
    throw new Error("Debe definir al menos una clave de contexto para asegurar la trazabilidad.");
  }

  if (!currentTemplate.searchKeys?.length) {
    throw new Error("Debe definir al menos una clave de búsqueda para localizar el contexto durante la operación.");
  }

  if (!currentTemplate.sections.length) {
    throw new Error("La plantilla debe contener al menos una sección.");
  }

  const totalFields = currentTemplate.sections.reduce(
    (total, section) => total + section.fields.length,
    0
  );

  if (!totalFields) {
    throw new Error("La plantilla debe contener al menos un campo.");
  }

  const allFields = currentTemplate.sections.flatMap((section) => section.fields || []);
  const keys = allFields
    .filter((field) => !["separator", "title", "note"].includes(field.type))
    .map((field) => String(field.key || "").trim());

  if (keys.some((key) => !key)) {
    throw new Error("Todos los campos de captura deben tener una clave interna válida.");
  }

  if (new Set(keys).size !== keys.length) {
    throw new Error("Las claves internas de los campos no pueden estar duplicadas.");
  }

  const invalidCatalogField = allFields.find((field) =>
    ["list", "multiselect"].includes(field.type) &&
    (!field.catalogId || !getFieldEngineCatalogs().some((catalog) => catalog.id === field.catalogId && catalog.active && catalog.values?.length))
  );

  if (invalidCatalogField) {
    throw new Error(`El campo "${invalidCatalogField.name}" requiere un catálogo activo con valores.`);
  }

  const publishedAt = new Date().toISOString();

  const lineageId = currentTemplate.versionGroupId || currentTemplate.id;
  const nextTemplates = templates.map((template) => {
    if ((template.versionGroupId || template.id) === lineageId && template.id !== templateId && template.state === TEMPLATE_STATES.PUBLISHED) {
      return {
        ...template,
        state: TEMPLATE_STATES.OBSOLETE,
        updatedAt: publishedAt,
        history: [
          ...(template.history || []),
          {
            id: crypto.randomUUID(),
            action: "obsolete",
            version: template.version,
            date: publishedAt,
          },
        ],
      };
    }

    if (template.id !== templateId) {
      return template;
    }

    return {
      ...template,
      versionGroupId: lineageId,
      state: TEMPLATE_STATES.PUBLISHED,
      publishedAt,
      updatedAt: publishedAt,
      history: [
        ...(template.history || []),
        {
          id: crypto.randomUUID(),
          action: "published",
          version: template.version,
          date: publishedAt,
        },
      ],
    };
  });

  writeStorage(STORAGE_KEYS.templates, nextTemplates);

  return nextTemplates.find((template) => template.id === templateId);
};

export const saveFieldEngineCatalogs = (catalogs) =>
  writeStorage(STORAGE_KEYS.catalogs, catalogs);

export const saveFieldEngineAssetTypes = (assetTypes) =>
  writeStorage(STORAGE_KEYS.assetTypes, assetTypes);

export const saveFieldEngineActivityTypes = (activityTypes) =>
  writeStorage(STORAGE_KEYS.activityTypes, activityTypes);


export const getFieldEngineVersionHistory = (templateId) => {
  const templates = getFieldEngineTemplates();
  const current = templates.find((template) => template.id === templateId);
  if (!current) return [];
  const lineageId = current.versionGroupId || current.id;
  return templates
    .filter((template) => (template.versionGroupId || template.id) === lineageId)
    .sort((a, b) => Number(b.version || 0) - Number(a.version || 0));
};

export const getPublishedFieldEngineTemplates = () =>
  getFieldEngineTemplates().filter(
    (template) => template.state === TEMPLATE_STATES.PUBLISHED
  );

export const getPublishedTemplateById = (templateId) =>
  getPublishedFieldEngineTemplates().find(
    (template) => template.id === templateId
  ) || null;