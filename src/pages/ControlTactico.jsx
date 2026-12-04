import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Filter,
  Gauge,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import {
  getWorkOrders,
  changeWorkOrderStatus,
} from "../services/makeService";
import { obtenerAlertas } from "../services/alertasService";
import {
  assignOperatorToOrder,
  getResourceLoadSummary,
  getPlanningResources,
} from "../services/resourcePlanningService";
import "../styles/controlTactico.css";

const toLocalDateInput = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const columns = [
  ["pending", "Pendientes"],
  ["assigned", "Asignadas"],
  ["scheduled", "Programadas"],
  ["in_progress", "En ejecución"],
  ["completed", "Finalizadas"],
];

const priorityLabels = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  critical: "Crítica",
};

export default function ControlTactico() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(() => getWorkOrders());
  const [resources, setResources] = useState(() => getPlanningResources());
  const [selectedResource, setSelectedResource] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateInput());
  const [alerts, setAlerts] = useState(() => obtenerAlertas());
  const [assignmentByOrder, setAssignmentByOrder] = useState({});

  const refresh = useCallback(() => {
    setOrders(getWorkOrders());
    setResources(getPlanningResources());
    setAlerts(obtenerAlertas());
  }, []);

  useEffect(() => {
    const handler = refresh;
    const events = [
      "make-updated",
      "operators-updated",
      "ganus-alertas-actualizadas",
      "lotes-updated",
    ];
    events.forEach((eventName) => window.addEventListener(eventName, handler));
    return () => events.forEach((eventName) => window.removeEventListener(eventName, handler));
  }, [refresh]);

  const filteredOrders = useMemo(
    () => orders.filter((order) => {
      const resourceMatch = selectedResource === "all"
        || (order.assignedOperators || []).some(
          (operator) => String(operator.id) === String(selectedResource)
        );
      const priorityMatch = selectedPriority === "all" || order.priority === selectedPriority;
      return resourceMatch && priorityMatch;
    }),
    [orders, selectedResource, selectedPriority]
  );

  const loadSummary = useMemo(
    () => getResourceLoadSummary(selectedDate),
    [selectedDate, orders]
  );

  const criticalAlerts = alerts.filter((alert) => ["Crítica", "Alta"].includes(alert.prioridad));
  const totalLoadMinutes = loadSummary.reduce((total, item) => total + item.usedMinutes, 0);
  const overloadedResources = loadSummary.filter(
    (item) => item.utilization > 100 || item.conflicts.length > 0
  ).length;

  const moveOrder = (orderId, status) => {
    try {
      changeWorkOrderStatus(orderId, status);
      refresh();
    } catch (error) {
      window.alert(error.message);
    }
  };

  const assignResource = (orderId) => {
    const resourceId = assignmentByOrder[orderId];
    if (!resourceId) return;

    try {
      assignOperatorToOrder(orderId, resourceId);
      setAssignmentByOrder((current) => ({ ...current, [orderId]: "" }));
      refresh();
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="control-tactico-page">
        <PageHeader
          title="Control táctico"
          description="Centro de supervisión del cumplimiento, las cargas de recursos, las órdenes y las alertas de campo de GANUS."
          actions={(
            <button className="tactico-header-action" type="button" onClick={() => navigate("/work-orders")}>
              <ClipboardList size={17} />
              Ver órdenes
            </button>
          )}
        />

        <section className="tactico-toolbar">
          <div className="tactico-toolbar__head">
            <div>
              <span className="tactico-eyebrow">Planeación operativa</span>
              <h2>Filtros de supervisión</h2>
            </div>
            <button
              type="button"
              className="tactico-reset"
              onClick={() => {
                setSelectedResource("all");
                setSelectedPriority("all");
                setSelectedDate(toLocalDateInput());
              }}
            >
              Restablecer
            </button>
          </div>
          <div className="tactico-toolbar__filters">
            <label>
              <span><Filter size={16} /> Recurso</span>
              <select value={selectedResource} onChange={(event) => setSelectedResource(event.target.value)}>
                <option value="all">Todos los recursos</option>
                {resources.map((resource) => (
                  <option key={resource.id} value={resource.id}>{resource.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Prioridad</span>
              <select value={selectedPriority} onChange={(event) => setSelectedPriority(event.target.value)}>
                <option value="all">Todas</option>
                <option value="critical">Crítica</option>
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </select>
            </label>
            <label>
              <span><CalendarDays size={16} /> Fecha de carga</span>
              <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
            </label>
          </div>
        </section>

        <section className="tactico-summary">
          <article>
            <div className="tactico-summary__icon"><ClipboardList size={19} /></div>
            <div><span>Órdenes visibles</span><strong>{filteredOrders.length}</strong></div>
          </article>
          <article>
            <div className="tactico-summary__icon tactico-summary__icon--alert"><AlertTriangle size={19} /></div>
            <div><span>Alertas prioritarias</span><strong>{criticalAlerts.length}</strong></div>
          </article>
          <article>
            <div className="tactico-summary__icon tactico-summary__icon--load"><Gauge size={19} /></div>
            <div><span>Horas asignadas</span><strong>{Math.round((totalLoadMinutes / 60) * 10) / 10}</strong></div>
          </article>
          <article>
            <div className="tactico-summary__icon tactico-summary__icon--warning"><AlertTriangle size={19} /></div>
            <div><span>Conflictos de carga</span><strong>{overloadedResources}</strong></div>
          </article>
        </section>

        <section className="tactico-alerts">
          <div className="tactico-panel-title">
            <div><AlertTriangle size={18} /><span>Alertas de campo</span></div>
            <button type="button" onClick={() => navigate("/alertas")}>Gestionar alertas</button>
          </div>
          <div className="tactico-alerts__grid">
            {criticalAlerts.slice(0, 6).map((alert) => (
              <article key={alert.id}>
                <div className="tactico-alert-icon"><AlertTriangle size={18} /></div>
                <div className="tactico-alert-content">
                  <div className="tactico-alert-content__top">
                    <strong>{alert.titulo}</strong>
                    <span>{alert.prioridad}</span>
                  </div>
                  <p>{alert.descripcion}</p>
                </div>
              </article>
            ))}
            {!criticalAlerts.length && (
              <div className="tactico-empty">No hay alertas prioritarias pendientes.</div>
            )}
          </div>
        </section>

        <section className="tactico-kanban">
          <div className="tactico-panel-title">
            <div><ClipboardList size={18} /><span>Kanban de ejecución</span></div>
            <strong>{filteredOrders.length} órdenes</strong>
          </div>
          <div className="tactico-kanban__grid">
            {columns.map(([status, label]) => {
              const items = filteredOrders.filter((order) => order.status === status);
              return (
                <div className="tactico-column" key={status}>
                  <header>
                    <div>
                      <span>{label}</span>
                      <strong>{items.length}</strong>
                    </div>
                  </header>
                  <div className="tactico-column__body">
                    {items.map((order) => {
                      const selectedOperator = assignmentByOrder[order.id] || "";
                      return (
                        <article className="tactico-order-card" key={order.id}>
                          <div className="tactico-order-card__topline">
                            <span className={`tactico-priority tactico-priority--${order.priority}`}>
                              {priorityLabels[order.priority] || order.priority}
                            </span>
                            <small>{order.code || order.id}</small>
                          </div>
                          <h3>{order.routineName || "Orden de trabajo"}</h3>
                          <p>{order.templateName || "Plantilla sin nombre"}</p>
                          <div className="tactico-order-card__meta">
                            <span><CalendarDays size={14} /> {order.plannedDate || "Sin fecha"}</span>
                            <span><Clock3 size={14} /> {order.plannedTime || "Sin hora"}</span>
                          </div>
                          <div className="tactico-order-card__resource">
                            <div className="tactico-order-card__meta">
                              <span><UserRound size={14} /> {(order.assignedOperators || []).map((operator) => operator.nombre).join(", ") || "Sin asignar"}</span>
                            </div>
                            {status === "pending" && (
                              <div className="tactico-assignment">
                                <select
                                  aria-label={`Asignar recurso a ${order.code || order.id}`}
                                  value={selectedOperator}
                                  onChange={(event) => setAssignmentByOrder((current) => ({ ...current, [order.id]: event.target.value }))}
                                >
                                  <option value="">Asignar recurso</option>
                                  {resources.map((resource) => (
                                    <option key={resource.id} value={resource.id}>{resource.name}</option>
                                  ))}
                                </select>
                                <button type="button" onClick={() => assignResource(order.id)} disabled={!selectedOperator}>
                                  Asignar
                                </button>
                              </div>
                            )}
                          </div>
                          {status === "pending" && <button className="tactico-order-action" onClick={() => moveOrder(order.id, "scheduled")}>Programar</button>}
                          {status === "assigned" && <button className="tactico-order-action" onClick={() => moveOrder(order.id, "scheduled")}>Confirmar programación</button>}
                          {status === "scheduled" && <button className="tactico-order-action" onClick={() => moveOrder(order.id, "in_progress")}>Iniciar ejecución</button>}
                          {status === "in_progress" && <button className="tactico-order-action" onClick={() => moveOrder(order.id, "completed")}><CheckCircle2 size={16} /> Cerrar orden</button>}
                        </article>
                      );
                    })}
                    {!items.length && <div className="tactico-column__empty">Sin órdenes</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="tactico-load">
          <div className="tactico-panel-title">
            <div><UserRound size={18} /><span>Carga de recursos</span></div>
            <span>{selectedDate}</span>
          </div>
          <div className="tactico-load__grid">
            {loadSummary.map((summary) => {
              const resource = resources.find((item) => String(item.id) === summary.resourceId);
              const warning = summary.utilization > 100 || summary.conflicts.length > 0;
              return (
                <article key={summary.resourceId} className={warning ? "warning" : ""}>
                  <div className="tactico-load__header">
                    <div><strong>{resource?.name}</strong><span>{resource?.role}</span></div>
                    <span className={warning ? "tactico-load__percent warning" : "tactico-load__percent"}>{summary.utilization}%</span>
                  </div>
                  <div className="tactico-load__bar"><span style={{ width: `${Math.min(summary.utilization, 100)}%` }} /></div>
                  <div className="tactico-load__footer">
                    <small>{Math.round((summary.usedMinutes / 60) * 10) / 10} h usadas / {resource?.capacityHours || 8} h disponibles</small>
                    <span>{summary.items.length} asignaciones</span>
                  </div>
                  {warning && <div className="tactico-load__warning"><AlertTriangle size={14} /> Revisar carga o conflicto</div>}
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
