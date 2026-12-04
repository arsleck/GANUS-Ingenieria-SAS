import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  FileText,
  LayoutTemplate,
  PencilRuler,
  Search,
  Workflow,
} from "lucide-react";
import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import { getFieldEngineTemplates } from "../services/fieldEngineService";
import "../styles/fieldengine/fieldEngineHome.css";

const stateLabel = { published: "Publicada", draft: "Borrador", obsolete: "Obsoleta" };

export default function FieldEngineHome() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const templates = getFieldEngineTemplates();
  const activeTemplates = templates.filter((item) => item.state !== "obsolete");
  const published = activeTemplates.filter((item) => item.state === "published").length;
  const drafts = activeTemplates.filter((item) => item.state === "draft").length;

  const recentTemplates = useMemo(() => {
    const term = search.trim().toLowerCase();
    return activeTemplates
      .filter((item) => !term || `${item.name} ${item.description}`.toLowerCase().includes(term))
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [activeTemplates, search]);

  return (
    <div className="fe-home-shell">
      <Sidebar />
      <div className="fe-home-main">
        <Navbar />
        <main className="fe-home-page">
          <header className="fe-home-hero-new">
            <div className="fe-home-hero-new__copy">
              <div className="fe-eyebrow"><FileText size={15} /> FORMULARIOS · FIELD ENGINE</div>
              <h1>Constructor de plantillas</h1>
              <p>Construya la estructura de captura, defina sus claves de búsqueda, revise la vista previa y publique una versión controlada. La asignación del formulario se realiza posteriormente en Planificación.</p>
              <div className="fe-hero-pills">
                <span><PencilRuler size={14} /> Construcción</span>
                <span><Search size={14} /> Claves de búsqueda</span>
                <span><CheckCircle2 size={14} /> Publicación controlada</span>
              </div>
            </div>
            <div className="fe-home-hero-new__actions">
              <button className="fe-btn fe-btn--primary" onClick={() => navigate("/field-engine/templates")}><LayoutTemplate size={17} /> Ver plantillas <ArrowRight size={16} /></button>
              <button className="fe-btn fe-btn--secondary" onClick={() => navigate("/planificacion")}><Workflow size={17} /> Ir a Planificación</button>
            </div>
          </header>

          <section className="fe-kpi-grid">
            <article><div className="fe-kpi-icon"><LayoutTemplate size={19} /></div><div><span>Plantillas</span><strong>{templates.length}</strong><small>Estructuras configuradas</small></div></article>
            <article><div className="fe-kpi-icon"><CheckCircle2 size={19} /></div><div><span>Publicadas</span><strong>{published}</strong><small>Disponibles para planificación</small></div></article>
            <article><div className="fe-kpi-icon"><PencilRuler size={19} /></div><div><span>Borradores</span><strong>{drafts}</strong><small>Pendientes de publicación</small></div></article>
          </section>

          <section className="fe-lifecycle">
            <div className="fe-section-head">
              <div><span className="fe-section-kicker">FLUJO DEL MÓDULO</span><h2>Construir, revisar y publicar</h2><p>Field Engine define el formulario. Planificación decide cuándo, sobre quién y quién lo ejecuta.</p></div>
              <button className="fe-link-button" onClick={() => navigate("/field-engine/templates")}>Abrir constructor <ArrowRight size={16} /></button>
            </div>
            <div className="fe-lifecycle-grid">
              {[{ n: "01", t: "Plantilla", d: "Nombre, descripción y estructura de captura.", i: LayoutTemplate }, { n: "02", t: "Campos y claves", d: "Tipos de campo, catálogos y claves de búsqueda.", i: Search }, { n: "03", t: "Vista previa", d: "Compruebe cómo se comportará la captura antes de publicar.", i: FileText }, { n: "04", t: "Publicación", d: "La versión publicada queda protegida contra edición.", i: CheckCircle2 }].map(({ n, t, d, i: Icon }) => (
                <article key={n} className="fe-lifecycle-card"><span>{n}</span><Icon size={20} /><h3>{t}</h3><p>{d}</p></article>
              ))}
            </div>
          </section>

          <section className="fe-quick-section">
            <div className="fe-section-head"><div><span className="fe-section-kicker">ACCIONES</span><h2>Administrar plantillas</h2></div></div>
            <div className="fe-quick-grid">
              <button onClick={() => navigate("/field-engine/templates")}><LayoutTemplate size={20} /><div><strong>Plantillas</strong><span>Crear, editar y publicar.</span></div><ArrowRight size={16} /></button>
              <button onClick={() => navigate("/field-engine/templates")}><FilePlus2 size={20} /><div><strong>Nueva plantilla</strong><span>Iniciar una nueva estructura.</span></div><ArrowRight size={16} /></button>
              <button onClick={() => navigate("/planificacion")}><Workflow size={20} /><div><strong>Planificación</strong><span>Asignar formularios publicados a tareas.</span></div><ArrowRight size={16} /></button>
            </div>
          </section>

          <section className="fe-list-panel">
            <div className="fe-panel-head"><div><span className="fe-section-kicker">CONTROL DE VERSIONES</span><h2>Plantillas disponibles</h2></div><label className="fe-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar plantilla" /></label></div>
            {recentTemplates.length ? recentTemplates.map((template) => (
              <article key={template.id} className="fe-recent-row">
                <span className="fe-recent-icon"><LayoutTemplate size={17} /></span>
                <div><strong>{template.name}</strong><span>{template.description || "Sin descripción"}</span></div>
                <div className="fe-recent-status"><b className={`state-${template.state}`}>{stateLabel[template.state] || "Borrador"}</b><small>v{template.version}</small></div>
                <button className="fe-link-button" onClick={() => navigate(template.state === "published" ? `/field-engine/capture/${template.id}` : `/field-engine/${template.id}`)}>Abrir <ArrowRight size={15} /></button>
              </article>
            )) : <div className="fe-empty">No hay plantillas que coincidan con la búsqueda.</div>}
          </section>
        </main>
      </div>
    </div>
  );
}
