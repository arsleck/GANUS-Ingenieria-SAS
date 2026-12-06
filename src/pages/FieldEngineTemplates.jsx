import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FilePlus2,
  FileText,
  Workflow,
  Layers3,
  Search,
  Clock3,
  ChevronRight,
  PencilLine,
  ClipboardCheck,
} from "lucide-react";



import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";


import {
  createFieldEngineTemplate,
  getFieldEngineTemplates,
} from "../services/fieldEngineService";
import { permisosDeSesion } from "../services/permissionGuard";

import "../styles/fieldengine/fieldEngineTemplates.css";

export default function FieldEngineTemplates() {
  const navigate = useNavigate();
  // Solo el Administrador crea, edita y publica plantillas.
  const permisos = permisosDeSesion("Formularios");
  const [search, setSearch] = useState("");

  const [templates, setTemplates] = useState(() =>
    getFieldEngineTemplates().filter((template) => template.state !== "obsolete")
  );

  const filteredTemplates = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    if (!normalizedSearch) {
      return templates;
    }

    return templates.filter((template) => {
      const searchableContent = [
        template.name,
        template.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableContent.includes(
        normalizedSearch
      );
    });
  }, [search, templates]);

  const handleCreateTemplate = () => {
    const template = createFieldEngineTemplate();

    setTemplates(getFieldEngineTemplates().filter((template) => template.state !== "obsolete"));

    navigate(`/field-engine/${template.id}`);
  };

  const handleOpenTemplate = (template) => {
    if (template.state === "published") {
      navigate(
        `/field-engine/capture/${template.id}`
      );

      return;
    }

    navigate(`/field-engine/${template.id}`);
  };

  const getFieldCount = (template) =>
    template.sections?.reduce(
      (total, section) =>
        total + (section.fields?.length || 0),
      0
    ) || 0;

  const publishedTemplates = templates.filter(
    (template) => template.state === "published"
  ).length;

  const draftTemplates = templates.filter(
    (template) => template.state === "draft"
  ).length;

  return (
    <div className="fe-templates-shell">
      <Sidebar />

      <div className="fe-templates-main">
        <Navbar />

        <main className="fe-templates">
          <header className="fe-templates__header">
            <div>
              <h1>Formularios</h1>

              <p>
                Administra las plantillas que definen la captura de información en GANUS. Aquí se construyen, validan y publican; la asignación a tareas se realiza en Planificación.
              </p>
            </div>

            <div className="fe-templates__actions">

              <button
                type="button"
                className="fe-templates__make-button"
                onClick={() => navigate("/planificacion")}
              >
                <Workflow size={18} />
                <span>Ir a Planificación</span>
              </button>
              {permisos.crear && (
                <button
                  type="button"
                  className="fe-templates__create-button"
                  onClick={handleCreateTemplate}
                >
                  <FilePlus2 size={18} />
                  <span>Nueva plantilla</span>
                </button>
              )}
            </div>
          </header>

          <section className="fe-templates__stats">
            <article className="fe-template-stat">
              <div className="fe-template-stat__icon">
                <Layers3 size={21} />
              </div>

              <div>
                <span>Plantillas</span>

                <strong>{templates.length}</strong>

                <small>
                  Estructuras configuradas
                </small>
              </div>
            </article>

            <article className="fe-template-stat">
              <div className="fe-template-stat__icon">
                <FileText size={21} />
              </div>

              <div>
                <span>Publicadas</span>

                <strong>{publishedTemplates}</strong>

                <small>
                  Disponibles para operación
                </small>
              </div>
            </article>

            <article className="fe-template-stat">
              <div className="fe-template-stat__icon">
                <Clock3 size={21} />
              </div>

              <div>
                <span>Borradores</span>

                <strong>{draftTemplates}</strong>

                <small>
                  Pendientes de publicación
                </small>
              </div>
            </article>
          </section>

          <section className="fe-template-manager">
            <div className="fe-template-manager__header">
              <div>
                <h2>Plantillas de captura</h2>

                <p>
                  Abre un borrador para continuar su
                  configuración o ejecuta una plantilla
                  publicada.
                </p>
              </div>

              <label className="fe-template-search">
                <Search size={18} />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Buscar plantilla"
                />
              </label>
            </div>

            <div className="fe-template-list">
              {filteredTemplates.length > 0 ? (
                filteredTemplates.map((template) => {
                  const isPublished =
                    template.state === "published";
                  const bloqueada = !isPublished && !permisos.editar;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      className="fe-template-card"
                      disabled={bloqueada}
                      title={bloqueada ? "Solo el Administrador edita las plantillas." : undefined}
                      onClick={() =>
                        handleOpenTemplate(template)
                      }
                    >
                      <div className="fe-template-card__icon">
                        {isPublished ? (
                          <ClipboardCheck size={22} />
                        ) : (
                          <PencilLine size={22} />
                        )}
                      </div>

                      <div className="fe-template-card__content">
                        <div className="fe-template-card__title">
                          <h3>
                            {template.name ||
                              "Plantilla sin nombre"}
                          </h3>

                          <span
                            className={`fe-template-card__status fe-template-card__status--${
                              isPublished
                                ? "published"
                                : "draft"
                            }`}
                          >
                            {isPublished
                              ? "Publicada"
                              : "Borrador"}
                          </span>
                        </div>

                        <p>
                          {template.description ||
                            "Plantilla dinámica de captura configurada en Formularios."}
                        </p>

                        <div className="fe-template-card__meta">
                          <span>
                            {template.sections?.length || 0}{" "}
                            secciones
                          </span>

                          <span>
                            {getFieldCount(template)} campos
                          </span>

                          <span>
                            Versión {template.version || 1}
                          </span>

                          <span>
                            {isPublished
                              ? "Abrir formulario"
                              : bloqueada
                                ? "Edición solo para el Administrador"
                                : "Continuar edición"}
                          </span>
                        </div>
                      </div>

                      <ChevronRight
                        className="fe-template-card__arrow"
                        size={20}
                      />
                    </button>
                  );
                })
              ) : (
                <div className="fe-template-empty">
                  <FileText size={28} />

                  <h3>
                    No se encontraron plantillas
                  </h3>

                  <p>
                    Ajusta la búsqueda o crea una nueva
                    estructura de captura.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}