import { CheckCircle2, Clock3, Copy, History, X } from "lucide-react";

export default function VersionHistoryModal({
  template,
  versions,
  onClose,
  onCreateVersion,
}) {
  return (
    <div className="fe-preview-overlay" role="presentation" onMouseDown={onClose}>
      <section
        className="fe-preview-modal fe-version-history-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fe-version-history-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="fe-preview-header">
          <div>
            <span>CONTROL DE VERSIONES</span>
            <h2 id="fe-version-history-title">Historial de {template.name}</h2>
            <p>La versión publicada más reciente es la válida para consumo operativo.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar historial" title="Cerrar">
            <X size={19} />
          </button>
        </header>

        <div className="fe-version-history-list">
          {versions.length ? versions.map((version) => {
            const published = version.state === "published";
            const obsolete = version.state === "obsolete";
            return (
              <article key={version.id} className="fe-version-history-item">
                <div className="fe-version-history-item__icon">
                  {published ? <CheckCircle2 size={18} /> : obsolete ? <History size={18} /> : <Clock3 size={18} />}
                </div>
                <div className="fe-version-history-item__body">
                  <div className="fe-version-history-item__title">
                    <strong>Versión {version.version}</strong>
                    <span className={`fe-status fe-status--${published ? "published" : "draft"}`}>
                      {published ? "Publicada · válida" : obsolete ? "Obsoleta" : "Borrador"}
                    </span>
                  </div>
                  <p>{version.updatedAt ? new Date(version.updatedAt).toLocaleString("es-CO") : "Sin fecha"}</p>
                  <small>{version.code} · {version.sections?.length || 0} secciones · {version.sections?.reduce((total, section) => total + (section.fields?.length || 0), 0) || 0} campos</small>
                </div>
              </article>
            );
          }) : (
            <div className="fe-config-empty"><History size={22} /><div><strong>Sin historial registrado</strong><p>La versión actual quedará registrada al publicar.</p></div></div>
          )}
        </div>

        <footer className="fe-preview-footer">
          <button type="button" className="fe-button fe-button--secondary" onClick={onClose}>Cerrar</button>
          {template.state === "published" && (
            <button type="button" className="fe-button fe-button--primary" onClick={onCreateVersion}>
              <Copy size={17} />
              Crear nueva versión
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}
