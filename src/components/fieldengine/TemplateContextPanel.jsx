import { FileStack, Info, Layers3, ListChecks, PackageSearch, Workflow, MapPinned } from "lucide-react";
import { CONSUMER_MODULES } from "../../constants/fieldEngineConstants";

export default function TemplateContextPanel({
  template,
  onChange,
  processes = [],
  activityTypes = [],
  assetTypes = [],
  farms = [],
}) {
  const activeProcesses = processes.filter((item) => item.active !== false);
  const activeActivities = activityTypes.filter((item) => item.active !== false);
  const activeAssets = assetTypes.filter((item) => item.active !== false);

  const selectedProcess = activeProcesses.find((item) => item.id === template.processId);
  const selectedActivity = activeActivities.find((item) => item.id === template.activityTypeId);
  const selectedAsset = activeAssets.find((item) => item.id === template.assetTypeId);
  const activeFarms = farms.filter((item) => item.active !== false);
  const selectedFarm = activeFarms.find((item) => String(item.id) === String(template.farmId));

  const contextSummary = [
    selectedProcess?.name,
    selectedActivity?.name,
    selectedAsset?.name,
    selectedFarm?.name,
  ].filter(Boolean);

  const inferredContext =
    selectedAsset ? "Tipo de activo" : selectedActivity ? "Tipo de actividad" : selectedProcess ? "Proceso" : "Finca / contexto general";

  return (
    <section className="fe-panel fe-context-panel">
      <div className="fe-panel__heading">
        <div className="fe-panel__heading-icon"><Info size={19} /></div>
        <div>
          <h2>Paso 1 · Definir el contexto</h2>
          <p>Indica dónde se utilizará la plantilla. La asignación concreta a una tarea o rutina se realiza posteriormente desde Planificación.</p>
        </div>
      </div>

      <div className="fe-context-grid">
        <label className="fe-form-field fe-form-field--wide">
          <span>Nombre de la plantilla *</span>
          <div className="fe-input-with-icon">
            <FileStack size={17} />
            <input type="text" value={template.name} onChange={(event) => onChange("name", event.target.value)} placeholder="Nombre de la plantilla" required />
          </div>
        </label>

        <label className="fe-form-field fe-form-field--wide">
          <span>Descripción</span>
          <textarea value={template.description} onChange={(event) => onChange("description", event.target.value)} placeholder="Describe el propósito de la plantilla" rows="3" />
        </label>

        <label className="fe-form-field">
          <span><Layers3 size={15} /> Módulo consumidor *</span>
          <select value={template.consumerModule || ""} onChange={(event) => onChange("consumerModule", event.target.value)}>
            <option value="">Selecciona un módulo</option>
            {CONSUMER_MODULES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>

        <label className="fe-form-field">
          <span><Workflow size={15} /> Proceso</span>
          <select value={template.processId || ""} onChange={(event) => { onChange("processId", event.target.value); if (!event.target.value) onChange("activityTypeId", ""); }} disabled={!activeProcesses.length}>
            <option value="">No aplica / general</option>
            {activeProcesses.map((item) => <option key={item.id} value={item.id}>{item.name}{item.code ? ` · ${item.code}` : ""}</option>)}
          </select>
        </label>

        <label className="fe-form-field">
          <span><ListChecks size={15} /> Tipo de actividad</span>
          <select value={template.activityTypeId || ""} onChange={(event) => onChange("activityTypeId", event.target.value)} disabled={!activeActivities.length}>
            <option value="">No aplica / general</option>
            {activeActivities.map((item) => <option key={item.id} value={item.id}>{item.name}{item.code ? ` · ${item.code}` : ""}</option>)}
          </select>
        </label>

        <label className="fe-form-field">
          <span><PackageSearch size={15} /> Tipo de activo</span>
          <select value={template.assetTypeId || ""} onChange={(event) => onChange("assetTypeId", event.target.value)} disabled={!activeAssets.length}>
            <option value="">No aplica / general</option>
            {activeAssets.map((item) => <option key={item.id} value={item.id}>{item.name}{item.code ? ` · ${item.code}` : ""}</option>)}
          </select>
        </label>

        <label className="fe-form-field">
          <span><MapPinned size={15} /> Finca base</span>
          <select value={template.farmId || ""} onChange={(event) => onChange("farmId", event.target.value)} disabled={!activeFarms.length}>
            <option value="">No aplica / general</option>
            {activeFarms.map((item) => <option key={item.id} value={item.id}>{item.name}{item.code ? ` · ${item.code}` : ""}</option>)}
          </select>
        </label>
      </div>

      <div className="fe-context-summary" role="status">
        <strong>Resultado del contexto</strong>
        <span>La plantilla quedará disponible para el módulo seleccionado y podrá reutilizarse en {contextSummary.length ? contextSummary.join(" · ") : inferredContext.toLowerCase()}.</span>
        <small>Contexto detectado: {template.contextType || inferredContext}{template.contextValue ? ` · ${template.contextValue}` : ""}</small>
      </div>
    </section>
  );
}
