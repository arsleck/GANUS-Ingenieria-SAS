import { Database, MapPinned, PackageSearch, ListChecks, Workflow } from "lucide-react";

export default function ContextStep({ routine }) {
  if (!routine.template) return <p>Primero selecciona una plantilla.</p>;
  const template = routine.template;
  const details = [
    ["Módulo consumidor", template.consumerModule, Database],
    ["Finca base", template.farmName, MapPinned],
    ["Proceso", template.processName, Workflow],
    ["Tipo de actividad", template.activityTypeName, ListChecks],
    ["Tipo de activo", template.assetTypeName, PackageSearch],
  ].filter(([, value]) => value);
  return (
    <section className="make-step">
      <div className="step-section-header">
        <div className="step-section-icon"><Database size={22} /></div>
        <div><h3>Contexto heredado</h3><p>El contexto definido en Field Engine acompaña la rutina y determina dónde puede utilizarse.</p></div>
      </div>
      <div className="form-grid">
        {details.map(([label, value, Icon]) => <div className="form-group" key={label}><label><Icon size={15} /> {label}</label><input value={value} readOnly /></div>)}
      </div>
      <div className="make-help">Claves de contexto: {(template.contextKeys || []).join(", ") || "No definidas"}. Claves de búsqueda: {(template.searchKeys || []).join(", ") || "No definidas"}.</div>
    </section>
  );
}
