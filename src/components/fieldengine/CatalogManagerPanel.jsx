import { useMemo, useState } from "react";
import { Database, Plus, Save, Trash2 } from "lucide-react";
import { saveFieldEngineCatalogs } from "../../services/fieldEngineService";

export default function CatalogManagerPanel({ catalogs, onChange }) {
  const [drafts, setDrafts] = useState(catalogs || []);
  const [editingId, setEditingId] = useState(null);

  const activeCount = useMemo(() => drafts.filter((item) => item.active).length, [drafts]);

  const update = (id, property, value) => {
    setDrafts((items) => items.map((item) => item.id === id ? { ...item, [property]: value } : item));
  };

  const addCatalog = () => {
    const catalog = {
      id: `catalog-${crypto.randomUUID()}`,
      name: "Nuevo catálogo",
      description: "Catálogo reutilizable de GANUS.",
      values: ["Valor 1"],
      active: true,
    };
    setDrafts((items) => [catalog, ...items]);
    setEditingId(catalog.id);
  };

  const remove = (id) => {
    setDrafts((items) => items.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const save = () => {
    const normalized = drafts.map((catalog) => ({
      ...catalog,
      name: String(catalog.name || "").trim(),
      description: String(catalog.description || "").trim(),
      values: Array.from(new Set((catalog.values || []).map((value) => String(value).trim()).filter(Boolean))),
      active: Boolean(catalog.active),
    }));
    if (normalized.some((catalog) => !catalog.name || !catalog.values.length)) {
      window.alert("Cada catálogo debe tener nombre y al menos un valor.");
      return;
    }
    const saved = saveFieldEngineCatalogs(normalized);
    setDrafts(saved);
    onChange?.(saved);
  };

  return (
    <section className="fe-panel fe-config-card fe-catalog-manager">
      <div className="fe-panel__heading">
        <div className="fe-panel__heading-icon"><Database size={19} /></div>
        <div>
          <h2>Catálogos reutilizables</h2>
          <p>Administra listas que pueden ser consumidas por múltiples plantillas y campos.</p>
        </div>
      </div>
      <div className="fe-catalog-toolbar">
        <span>{drafts.length} catálogos · {activeCount} activos</span>
        <button type="button" className="fe-small-action" onClick={addCatalog}><Plus size={16} /> Agregar catálogo</button>
      </div>
      <div className="fe-catalog-list">
        {drafts.map((catalog) => (
          <article className="fe-catalog-item" key={catalog.id}>
            <div className="fe-catalog-main">
              <label className="fe-form-field"><span>Nombre</span><input value={catalog.name} onChange={(e) => update(catalog.id, "name", e.target.value)} /></label>
              <label className="fe-form-field"><span>Descripción</span><input value={catalog.description} onChange={(e) => update(catalog.id, "description", e.target.value)} /></label>
            </div>
            <label className="fe-catalog-active"><input type="checkbox" checked={catalog.active} onChange={(e) => update(catalog.id, "active", e.target.checked)} /> Activo</label>
            <div className="fe-catalog-values">
              <span>Valores permitidos</span>
              {(catalog.values || []).map((value, index) => (
                <div className="fe-catalog-value" key={`${catalog.id}-${index}`}>
                  <input value={value} onChange={(e) => { const next = [...catalog.values]; next[index] = e.target.value; update(catalog.id, "values", next); }} />
                  <button type="button" onClick={() => update(catalog.id, "values", catalog.values.filter((_, valueIndex) => valueIndex !== index))} title="Eliminar valor" aria-label="Eliminar valor"><Trash2 size={14} /></button>
                </div>
              ))}
              <button type="button" className="fe-small-action fe-small-action--secondary" onClick={() => update(catalog.id, "values", [...(catalog.values || []), "Nuevo valor"])}><Plus size={14} /> Agregar valor</button>
            </div>
            <div className="fe-catalog-actions">
              <button type="button" className="fe-small-action fe-small-action--danger" onClick={() => remove(catalog.id)}><Trash2 size={15} /> Eliminar</button>
              {editingId === catalog.id && <span>Editando</span>}
            </div>
          </article>
        ))}
      </div>
      <div className="fe-catalog-footer">
        <span>Los cambios se aplican a los campos que referencien estos catálogos.</span>
        <button type="button" className="fe-small-action" onClick={save}><Save size={15} /> Guardar catálogos</button>
      </div>
    </section>
  );
}
