import {
  X,
  ClipboardList,
  User,
  Calendar,
  Flag,
  MapPinned,
  Clock3,
  UserPlus,
} from "lucide-react";

const textValue = (value, fallback = "-") => {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value === "string" || typeof value === "number") return String(value);
  return fallback;
};

const getOperatorId = (operator) => {
  if (!operator) return "";
  if (typeof operator === "object") return operator.id ?? operator.userId ?? "";
  return operator;
};

const getOperatorLabel = (operator) => {
  if (!operator) return "Recurso sin nombre";
  if (typeof operator === "string" || typeof operator === "number") return String(operator);
  return (
    operator.nombre ||
    operator.name ||
    operator.displayName ||
    operator.username ||
    operator.id ||
    "Recurso sin nombre"
  );
};

const getHistoryAction = (item) => {
  if (!item) return "Actualización";
  return textValue(item.action || item.accion || item.type, "Actualización");
};

const getHistoryDate = (item) => {
  if (!item) return "";
  return textValue(item.date || item.fecha || item.createdAt, "");
};

export default function WorkOrderDetails({
  order,
  open,
  onClose,
  resources = [],
  onAssign,
}) {
  if (!open || !order) return null;

  const assignedOperators = Array.isArray(order.assignedOperators)
    ? order.assignedOperators
    : [];

  const safeResources = Array.isArray(resources) ? resources : [];
  const history = Array.isArray(order.history) ? order.history : [];
  const selectedResourceId = getOperatorId(assignedOperators[0]);

  const handleOverlayMouseDown = (event) => {
    if (event.target === event.currentTarget) onClose?.();
  };

  return (
    <div
      className="workorder-details-overlay"
      onMouseDown={handleOverlayMouseDown}
      role="presentation"
    >
      <aside
        className="workorder-details"
        role="dialog"
        aria-modal="true"
        aria-labelledby="workorder-details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="workorder-details__header">
          <div>
            <span className="workorder-details__eyebrow">MAKE · Orden de trabajo</span>
            <h2 id="workorder-details-title">Detalle de la orden</h2>
            <small>{textValue(order.code || order.id, "Orden sin código")}</small>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            title="Cerrar detalle"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </button>
        </header>

        <section className="details-section">
          <h3>Información general</h3>

          <div className="detail-item">
            <ClipboardList size={18} />
            <div>
              <strong>Rutina</strong>
              <span>{textValue(order.routineName, "Sin rutina")}</span>
            </div>
          </div>

          <div className="detail-item">
            <Flag size={18} />
            <div>
              <strong>Prioridad</strong>
              <span>{textValue(order.priority, "Media")}</span>
            </div>
          </div>

          <div className="detail-item">
            <Clock3 size={18} />
            <div>
              <strong>Estado</strong>
              <span>{textValue(order.status, "Sin estado")}</span>
            </div>
          </div>
        </section>

        <section className="details-section">
          <h3>Contexto</h3>

          <div className="detail-item">
            <MapPinned size={18} />
            <div>
              <strong>Contexto operativo</strong>
              <span>{textValue(order.contextValue || order.contextKey, "Sin contexto")}</span>
            </div>
          </div>

          <div className="detail-item">
            <ClipboardList size={18} />
            <div>
              <strong>Plantilla</strong>
              <span>{textValue(order.templateName, "Sin plantilla")}</span>
            </div>
          </div>
        </section>

        <section className="details-section">
          <h3>Asignación de recurso</h3>

          <div className="detail-item detail-item--full">
            <UserPlus size={18} />
            <div className="detail-field">
              <strong>Responsable</strong>
              <select
                value={selectedResourceId}
                onChange={(event) => onAssign?.(order, event.target.value)}
                aria-label="Responsable de la orden"
              >
                <option value="">Sin asignar</option>
                {safeResources.map((resource) => (
                  <option key={resource.id} value={resource.id}>
                    {textValue(resource.name, "Recurso")} — {textValue(resource.role, "Sin rol")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="details-help">
            La asignación valida la capacidad diaria del recurso y ayuda a evitar conflictos de agenda.
          </p>
        </section>

        <section className="details-section">
          <h3>Operadores asignados</h3>

          {assignedOperators.length > 0 ? (
            assignedOperators.map((operator, index) => (
              <div key={String(getOperatorId(operator) || index)} className="detail-item">
                <User size={18} />
                <span>{getOperatorLabel(operator)}</span>
              </div>
            ))
          ) : (
            <p className="details-empty">No existen operadores asignados.</p>
          )}
        </section>

        <section className="details-section">
          <h3>Programación</h3>

          <div className="detail-item">
            <Calendar size={18} />
            <div>
              <strong>Fecha programada</strong>
              <span>{textValue(order.plannedDate, "Sin fecha")}</span>
            </div>
          </div>

          <div className="detail-item">
            <Clock3 size={18} />
            <div>
              <strong>Horario</strong>
              <span>
                {textValue(order.plannedTime, "Sin hora")}
                {order.plannedEndTime ? ` – ${textValue(order.plannedEndTime)}` : ""}
              </span>
            </div>
          </div>
        </section>

        <section className="details-section">
          <h3>Historial</h3>

          {history.length > 0 ? (
            history.map((item, index) => (
              <div key={String(item?.id || `${getHistoryAction(item)}-${index}`)} className="history-item">
                <strong>{getHistoryAction(item)}</strong>
                <small>{getHistoryDate(item)}</small>
              </div>
            ))
          ) : (
            <p className="details-empty">No hay registros.</p>
          )}
        </section>
      </aside>
    </div>
  );
}
