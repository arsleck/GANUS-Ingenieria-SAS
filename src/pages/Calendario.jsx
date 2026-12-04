import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ClipboardList,
  Plus,
  RefreshCw,
  Repeat2,
  Search,
  ShieldAlert,
  Trash2,
  X,
  Activity,
  ListTodo,
  ClipboardCheck,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import PrimaryButton from "../components/common/PrimaryButton";

import { obtenerActivos } from "../services/activosService";
import { obtenerUsuarios } from "../services/organizationService";
import {
  crearActividad,
  obtenerActividades,
} from "../services/actividadesService/actividadesService";
import {
  crearTarea,
  obtenerTareas,
} from "../services/tareasService";
import { getMakeRoutines, getWorkOrders } from "../services/makeService";
import {
  crearEventoCalendario,
  eliminarEventoCalendario,
  obtenerEventosCalendario,
} from "../services/calendarService";

import "../styles/calendario.css";

const EVENT_TYPES = {
  actividad: {
    label: "Actividad",
    icon: Activity,
    className: "calendar-event--activity",
  },
  tarea: {
    label: "Tarea",
    icon: ListTodo,
    className: "calendar-event--task",
  },
  evento: {
    label: "Evento",
    icon: CalendarDays,
    className: "calendar-event--event",
  },
  sanitario: {
    label: "Evento sanitario",
    icon: ShieldAlert,
    className: "calendar-event--health",
  },
  rutina: {
    label: "Rutina",
    icon: Repeat2,
    className: "calendar-event--routine",
  },
  orden: {
    label: "Orden",
    icon: ClipboardCheck,
    className: "calendar-event--order",
  },
};

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const pad = (value) => String(value).padStart(2, "0");

const toDateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const fromDateKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const startOfMonthGrid = (date) => {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const mondayIndex = (first.getDay() + 6) % 7;
  first.setDate(first.getDate() - mondayIndex);
  return first;
};

const endOfMonthGrid = (date) => {
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const mondayIndex = (last.getDay() + 6) % 7;
  last.setDate(last.getDate() + (6 - mondayIndex));
  return last;
};

const formatMonth = (date) =>
  new Intl.DateTimeFormat("es-CO", {
    month: "long",
    year: "numeric",
  }).format(date);

const formatLongDate = (key) =>
  new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fromDateKey(key));

const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

const getResourceIds = (item) => {
  const values = [
    item?.responsableId,
    item?.operatorId,
    item?.assignedOperatorId,
    ...(item?.assignedOperators || []).map((operator) => operator?.id),
    ...(item?.operators || []).map((operator) => operator?.id),
  ].filter((value) => value !== undefined && value !== null && value !== "");

  return [...new Set(values.map((value) => String(value)))];
};

const getResourceNames = (item) => {
  const values = [
    item?.responsableNombre,
    item?.operatorName,
    item?.assignedOperatorName,
    ...(item?.assignedOperators || []).map((operator) => operator?.nombre || operator?.name),
    ...(item?.operators || []).map((operator) => operator?.nombre || operator?.name),
  ].filter(Boolean);

  return [...new Set(values)];
};

const getRoutineOccurrences = (routine, rangeStart, rangeEnd) => {
  const schedule = routine.schedule || {};
  if (!schedule.startDate || schedule.enabled === false) return [];

  const start = fromDateKey(schedule.startDate);
  const end = schedule.endDate ? fromDateKey(schedule.endDate) : rangeEnd;
  const frequency = Math.max(Number(schedule.frequency) || 1, 1);
  const unit = schedule.unit || "days";
  const maxExecutions = Number(schedule.maxExecutions) || Infinity;
  const selectedDays = schedule.specificDays || [];
  const occurrences = [];

  if (schedule.repeat === false) {
    if (start >= rangeStart && start <= rangeEnd && start <= end) {
      occurrences.push({
        id: `${routine.id}-${toDateKey(start)}`,
        type: "rutina",
        title: routine.name || routine.templateName || "Rutina",
        description: routine.description || "",
        date: toDateKey(start),
        time: schedule.time || "",
        status: routine.status,
        priority: routine.priority || "medium",
        sourceId: routine.id,
        source: routine,
        resourceIds: getResourceIds(routine),
        resourceNames: getResourceNames(routine),
      });
    }

    return occurrences;
  }

  const firstDay = start > rangeStart ? start : rangeStart;
  const lastDay = end < rangeEnd ? end : rangeEnd;
  let cursor = new Date(firstDay);

  while (cursor <= lastDay && occurrences.length < maxExecutions) {
    const dayDiff = Math.round((cursor - start) / 86400000);
    const monthDiff =
      (cursor.getFullYear() - start.getFullYear()) * 12 +
      cursor.getMonth() -
      start.getMonth();
    const yearDiff = cursor.getFullYear() - start.getFullYear();

    let cadenceMatches = false;

    if (unit === "weeks") {
      cadenceMatches = dayDiff >= 0 && Math.floor(dayDiff / 7) % frequency === 0;
    } else if (unit === "months") {
      cadenceMatches =
        cursor.getDate() === start.getDate() &&
        monthDiff >= 0 &&
        monthDiff % frequency === 0;
    } else if (unit === "years") {
      cadenceMatches =
        cursor.getDate() === start.getDate() &&
        cursor.getMonth() === start.getMonth() &&
        yearDiff >= 0 &&
        yearDiff % frequency === 0;
    } else {
      cadenceMatches = dayDiff >= 0 && dayDiff % frequency === 0;
    }

    const weekday = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ][cursor.getDay()];

    const weekdayMatches =
      selectedDays.length === 0 || selectedDays.includes(weekday);

    if (cadenceMatches && weekdayMatches) {
      occurrences.push({
        id: `${routine.id}-${toDateKey(cursor)}`,
        type: "rutina",
        title: routine.name || routine.templateName || "Rutina",
        description: routine.description || "",
        date: toDateKey(cursor),
        time: schedule.time || "",
        status: routine.status,
        priority: routine.priority || "medium",
        sourceId: routine.id,
        source: routine,
        resourceIds: getResourceIds(routine),
        resourceNames: getResourceNames(routine),
      });
    }

    cursor = addDays(cursor, 1);
  }

  return occurrences;
};

const buildCalendarEvents = ({ activities, tasks, routines, orders, genericEvents, rangeStart, rangeEnd }) => {
  const mappedActivities = activities.map((item) => ({
    id: `actividad-${item.id}`,
    type: "actividad",
    title: item.actividad || item.tipoActividad || "Actividad",
    description: item.observacion || "",
    date: item.fechaProgramada || item.fecha,
    time: item.horaInicio || "",
    status: item.estado || "Registrada",
    priority: item.prioridad || "Media",
    sourceId: item.id,
    resourceIds: getResourceIds(item),
    resourceNames: getResourceNames(item),
  }));

  const mappedTasks = tasks.map((item) => ({
    id: `tarea-${item.id}`,
    type: "tarea",
    title: item.titulo || "Tarea",
    description: item.descripcion || "",
    date: item.fechaProgramada || item.fechaVencimiento,
    time: item.horaInicio || "",
    status: item.estado || "Pendiente",
    priority: item.prioridad || "Media",
    sourceId: item.id,
    resourceIds: getResourceIds(item),
    resourceNames: getResourceNames(item),
  }));

  const mappedOrders = orders
    .filter((item) => item.plannedDate)
    .map((item) => ({
      id: `orden-${item.id}`,
      type: "orden",
      title: item.routineName || "Orden de trabajo",
      description: item.observations || "",
      date: item.plannedDate,
      time: item.plannedTime || "",
      status: item.status || "Pendiente",
      priority: item.priority || "medium",
      sourceId: item.id,
      resourceIds: getResourceIds(item),
      resourceNames: getResourceNames(item),
    }));

  const mappedGeneric = genericEvents.map((item) => ({
    id: `evento-${item.id}`,
    type: item.tipo || "evento",
    title: item.titulo,
    description: item.descripcion || "",
    date: item.fecha,
    time: item.horaInicio || "",
    status: item.estado || "Programado",
    priority: item.prioridad || "Media",
    sourceId: item.id,
    source: item,
    removable: true,
    resourceIds: getResourceIds(item),
    resourceNames: getResourceNames(item),
  }));

  const sanitaryEvents = (JSON.parse(localStorage.getItem("eventos") || "[]") || []).map(
    (item) => ({
      id: `sanitario-${item.id}`,
      type: "sanitario",
      title: item.tipo || "Evento sanitario",
      description: item.descripcion || "",
      date: item.fecha,
      time: "",
      status: item.estado || "Activo",
      priority: "Alta",
      sourceId: item.id,
    })
  );

  const routineEvents = routines.flatMap((routine) =>
    getRoutineOccurrences(routine, rangeStart, rangeEnd)
  );

  return [
    ...mappedActivities,
    ...mappedTasks,
    ...mappedOrders,
    ...mappedGeneric,
    ...sanitaryEvents,
    ...routineEvents,
  ].filter((event) => event.date);
};

export default function Calendario() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(toDateKey(new Date()));
  const [view, setView] = useState("month");
  const [filter, setFilter] = useState("all");
  const [resourceFilter, setResourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [, setRefreshKey] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const usuarios = useMemo(() => obtenerUsuarios().filter((usuario) => usuario.estado === "Activo"), []);
  const [form, setForm] = useState({
    type: "tarea",
    titulo: "",
    descripcion: "",
    fecha: toDateKey(new Date()),
    horaInicio: "",
    horaFin: "",
    prioridad: "Media",
    activoId: "",
    responsableId: "",
  });

  const data = {
    activities: obtenerActividades(),
    tasks: obtenerTareas(),
    routines: getMakeRoutines(),
    orders: getWorkOrders(),
    genericEvents: obtenerEventosCalendario(),
    activos: obtenerActivos(),
  };

  useEffect(() => {
    const refresh = () => setRefreshKey((value) => value + 1);
    const events = [
      "tareas-updated",
      "actividades-updated",
      "make-updated",
      "calendar-updated",
      "activos-updated",
    ];

    events.forEach((eventName) => window.addEventListener(eventName, refresh));
    return () => events.forEach((eventName) => window.removeEventListener(eventName, refresh));
  }, []);

  const monthStart = startOfMonthGrid(currentMonth);
  const monthEnd = endOfMonthGrid(currentMonth);

  const allEvents = useMemo(() => {
    const mapped = buildCalendarEvents({ ...data, rangeStart: monthStart, rangeEnd: monthEnd });
    return mapped.filter((event) => {
      const matchesFilter = filter === "all" || event.type === filter;
      const normalizedSearch = search.trim().toLowerCase();
      const matchesSearch = !normalizedSearch ||
        `${event.title} ${event.description}`.toLowerCase().includes(normalizedSearch);
      const matchesResource =
        resourceFilter === "all" || event.resourceIds?.includes(String(resourceFilter));
      return matchesFilter && matchesSearch && matchesResource;
    });
  }, [data, filter, resourceFilter, search, monthStart, monthEnd]);

  const gridDays = useMemo(() => {
    const days = [];
    let cursor = new Date(monthStart);
    while (cursor <= monthEnd) {
      days.push(new Date(cursor));
      cursor = addDays(cursor, 1);
    }
    return days;
  }, [monthStart, monthEnd]);

  const eventsByDate = useMemo(() => {
    return allEvents.reduce((accumulator, event) => {
      if (!accumulator[event.date]) accumulator[event.date] = [];
      accumulator[event.date].push(event);
      return accumulator;
    }, {});
  }, [allEvents]);

  const selectedEvents = eventsByDate[selectedDate] || [];

  const stats = useMemo(() => ({
    total: allEvents.length,
    tasks: allEvents.filter((event) => event.type === "tarea").length,
    activities: allEvents.filter((event) => event.type === "actividad").length,
    routines: allEvents.filter((event) => event.type === "rutina").length,
  }), [allEvents]);

  const changeMonth = (amount) => {
    setCurrentMonth((previous) => {
      const nextMonth = new Date(
        previous.getFullYear(),
        previous.getMonth() + amount,
        1
      );
      setSelectedDate(toDateKey(nextMonth));
      return nextMonth;
    });
  };

  const goToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(toDateKey(today));
  };

  const openCreate = (date = selectedDate) => {
    setForm((previous) => ({
      ...previous,
      fecha: date,
      titulo: "",
      descripcion: "",
      horaInicio: "",
      horaFin: "",
      prioridad: "Media",
      activoId: "",
      responsableId: "",
    }));
    setShowCreate(true);
  };

  const submit = (event) => {
    event.preventDefault();

    try {
      const responsable = usuarios.find((usuario) => String(usuario.id) === String(form.responsableId));
      const responsabilidad = responsable
        ? {
            responsableId: responsable.id,
            responsableNombre: responsable.nombre,
            responsableRol: responsable.rol,
          }
        : {};

      if (form.type === "tarea") {
        crearTarea({
          activoId: form.activoId,
          titulo: form.titulo,
          descripcion: form.descripcion,
          fechaVencimiento: form.fecha,
          fechaProgramada: form.fecha,
          horaInicio: form.horaInicio,
          horaFin: form.horaFin,
          prioridad: form.prioridad,
          estado: "Pendiente",
          origenProgramacion: "calendario",
          ...responsabilidad,
        });
      } else if (form.type === "actividad") {
        crearActividad({
          activoId: form.activoId,
          actividad: form.titulo,
          tipoActividad: form.titulo,
          fecha: form.fecha,
          fechaProgramada: form.fecha,
          horaInicio: form.horaInicio,
          horaFin: form.horaFin,
          resultado: "",
          observacion: form.descripcion,
          estado: "Programada",
          prioridad: form.prioridad,
          origenProgramacion: "calendario",
          ...responsabilidad,
        });
      } else {
        crearEventoCalendario({
          tipo: "evento",
          titulo: form.titulo,
          descripcion: form.descripcion,
          fecha: form.fecha,
          horaInicio: form.horaInicio,
          horaFin: form.horaFin,
          prioridad: form.prioridad,
          activoId: form.activoId,
        });
      }

      setShowCreate(false);
      setSelectedDate(form.fecha);
      setCurrentMonth(fromDateKey(form.fecha));
      setRefreshKey((value) => value + 1);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const removeGenericEvent = (calendarEvent) => {
    if (!calendarEvent.removable) return;
    if (!window.confirm("¿Desea eliminar este evento del calendario?")) return;

    eliminarEventoCalendario(calendarEvent.sourceId);
    setRefreshKey((value) => value + 1);
  };

  const handleEventClick = (calendarEvent) => {
    if (calendarEvent.type === "tarea") navigate("/tareas");
    if (calendarEvent.type === "actividad") navigate("/actividades");
    if (calendarEvent.type === "rutina") navigate("/make");
    if (calendarEvent.type === "orden") navigate("/make");
  };

  return (
    <>
      <Sidebar />
      <Navbar />

      <main className="calendario-page">
        <PageHeader
          title="Calendario"
          description="Centro de programación de GANUS para ubicar actividades, tareas, eventos, rutinas y órdenes en el tiempo."
          actions={
            <PrimaryButton onClick={() => openCreate()}>
              <Plus size={17} />
              Nueva programación
            </PrimaryButton>
          }
        />

        <section className="calendar-summary-grid">
          <article className="calendar-summary-card">
            <div className="calendar-summary-icon"><CalendarDays size={20} /></div>
            <div><span>Programaciones visibles</span><strong>{stats.total}</strong></div>
          </article>
          <article className="calendar-summary-card">
            <div className="calendar-summary-icon"><ListTodo size={20} /></div>
            <div><span>Tareas</span><strong>{stats.tasks}</strong></div>
          </article>
          <article className="calendar-summary-card">
            <div className="calendar-summary-icon"><Activity size={20} /></div>
            <div><span>Actividades</span><strong>{stats.activities}</strong></div>
          </article>
          <article className="calendar-summary-card">
            <div className="calendar-summary-icon"><Repeat2 size={20} /></div>
            <div><span>Rutinas</span><strong>{stats.routines}</strong></div>
          </article>
        </section>

        <section className="calendar-toolbar">
          <div className="calendar-toolbar__navigation">
            <button className="calendar-icon-button" onClick={() => changeMonth(-1)} title="Mes anterior" aria-label="Mes anterior">
              <ChevronLeft size={19} />
            </button>
            <button className="calendar-today-button" onClick={goToday}>Hoy</button>
            <button className="calendar-icon-button" onClick={() => changeMonth(1)} title="Mes siguiente" aria-label="Mes siguiente">
              <ChevronRight size={19} />
            </button>
            <h2>{formatMonth(currentMonth)}</h2>
          </div>

          <div className="calendar-toolbar__tools">
            <label className="calendar-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar programación" />
            </label>

            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="calendar-filter">
              <option value="all">Todos</option>
              <option value="tarea">Tareas</option>
              <option value="actividad">Actividades</option>
              <option value="evento">Eventos</option>
              <option value="rutina">Rutinas</option>
              <option value="orden">Órdenes</option>
              <option value="sanitario">Sanitarios</option>
            </select>

            <select
              value={resourceFilter}
              onChange={(event) => setResourceFilter(event.target.value)}
              className="calendar-filter"
              aria-label="Filtrar por responsable"
            >
              <option value="all">Todos los responsables</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nombre}
                </option>
              ))}
            </select>

            <div className="calendar-view-switch">
              <button className={view === "month" ? "active" : ""} onClick={() => setView("month")}>Mes</button>
              <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>Agenda</button>
            </div>

            <button className="calendar-icon-button" onClick={() => setRefreshKey((value) => value + 1)} title="Actualizar" aria-label="Actualizar">
              <RefreshCw size={17} />
            </button>
          </div>
        </section>

        {view === "month" ? (
          <section className="calendar-layout">
            <div className="calendar-card">
              <div className="calendar-weekdays">
                {WEEKDAYS.map((day) => <div key={day}>{day}</div>)}
              </div>

              <div className="calendar-grid">
                {gridDays.map((day) => {
                  const key = toDateKey(day);
                  const events = eventsByDate[key] || [];
                  const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                  const isSelected = key === selectedDate;
                  const isToday = key === toDateKey(new Date());

                  return (
                    <button
                      key={key}
                      type="button"
                      className={`calendar-day ${!isCurrentMonth ? "calendar-day--outside" : ""} ${isSelected ? "calendar-day--selected" : ""}`}
                      onClick={() => setSelectedDate(key)}
                    >
                      <span className={`calendar-day__number ${isToday ? "calendar-day__number--today" : ""}`}>{day.getDate()}</span>
                      <div className="calendar-day__events">
                        {events.slice(0, 3).map((calendarEvent) => {
                          const config = EVENT_TYPES[calendarEvent.type] || EVENT_TYPES.evento;
                          const Icon = config.icon;
                          return (
                            <span
                              key={calendarEvent.id}
                              className={`calendar-event ${config.className}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                handleEventClick(calendarEvent);
                              }}
                              title={calendarEvent.title}
                            >
                              <Icon size={12} />
                              <span>{calendarEvent.title}</span>
                            </span>
                          );
                        })}
                        {events.length > 3 && <span className="calendar-more">+{events.length - 3} más</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <aside className="calendar-agenda-card">
              <div className="calendar-agenda-header">
                <div>
                  <span>Agenda seleccionada</span>
                  <h3>{formatLongDate(selectedDate)}</h3>
                </div>
                <button className="calendar-add-day" onClick={() => openCreate(selectedDate)} title="Programar en esta fecha" aria-label="Programar en esta fecha">
                  <Plus size={17} />
                </button>
              </div>

              <div className="calendar-agenda-list">
                {selectedEvents.length === 0 ? (
                  <div className="calendar-empty">
                    <CalendarDays size={30} />
                    <strong>Sin programación</strong>
                    <p>No hay elementos programados para esta fecha con los filtros actuales.</p>
                    <button onClick={() => openCreate(selectedDate)}>Programar actividad</button>
                  </div>
                ) : selectedEvents.map((calendarEvent) => {
                  const config = EVENT_TYPES[calendarEvent.type] || EVENT_TYPES.evento;
                  const Icon = config.icon;
                  return (
                    <article key={calendarEvent.id} className="calendar-agenda-item">
                      <div className={`calendar-agenda-item__icon ${config.className}`}><Icon size={17} /></div>
                      <div className="calendar-agenda-item__content">
                        <div className="calendar-agenda-item__topline">
                          <span>{config.label}</span>
                          {calendarEvent.time && <small><Clock3 size={12} /> {calendarEvent.time}</small>}
                        </div>
                        <button className="calendar-agenda-item__title" onClick={() => handleEventClick(calendarEvent)}>{calendarEvent.title}</button>
                        {calendarEvent.description && <p>{calendarEvent.description}</p>}
                        <div className="calendar-agenda-item__meta">
                          <span>{calendarEvent.status}</span>
                          <span>{calendarEvent.priority}</span>
                          {calendarEvent.resourceNames?.map((name) => (
                            <span key={name}>{name}</span>
                          ))}
                        </div>
                      </div>
                      {calendarEvent.removable && (
                        <button className="calendar-delete" onClick={() => removeGenericEvent(calendarEvent)} title="Eliminar evento" aria-label="Eliminar evento">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </aside>
          </section>
        ) : (
          <section className="calendar-list-card">
            <div className="calendar-list-header">
              <div>
                <span>Agenda mensual</span>
                <h2>Programaciones de {formatMonth(currentMonth)}</h2>
              </div>
              <span className="calendar-list-count">{allEvents.length} elementos</span>
            </div>

            <div className="calendar-list">
              {allEvents.length === 0 ? (
                <div className="calendar-empty calendar-empty--large">
                  <CalendarDays size={34} />
                  <strong>No hay programaciones</strong>
                  <p>Prueba otro filtro o registra una nueva programación.</p>
                </div>
              ) : allEvents
                .slice()
                .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
                .map((calendarEvent) => {
                  const config = EVENT_TYPES[calendarEvent.type] || EVENT_TYPES.evento;
                  const Icon = config.icon;
                  return (
                    <button key={calendarEvent.id} className="calendar-list-item" onClick={() => { setSelectedDate(calendarEvent.date); setView("month"); }}>
                      <span className={`calendar-list-item__icon ${config.className}`}><Icon size={18} /></span>
                      <span className="calendar-list-item__date">{calendarEvent.date}<small>{calendarEvent.time || "Sin hora"}</small></span>
                      <span className="calendar-list-item__main"><strong>{calendarEvent.title}</strong><small>{config.label} · {calendarEvent.status}{calendarEvent.resourceNames?.length ? ` · ${calendarEvent.resourceNames.join(", ")}` : ""}</small></span>
                      <ChevronRight size={17} />
                    </button>
                  );
                })}
            </div>
          </section>
        )}
      </main>

      {showCreate && (
        <div className="calendar-modal-overlay" onMouseDown={() => setShowCreate(false)}>
          <div className="calendar-modal" onMouseDown={(event) => event.stopPropagation()}>
            <header className="calendar-modal__header">
              <div>
                <span>Nueva programación</span>
                <h2>Agregar al calendario</h2>
              </div>
              <button onClick={() => setShowCreate(false)} title="Cerrar" aria-label="Cerrar"><X size={20} /></button>
            </header>

            <form onSubmit={submit} className="calendar-form">
              <div className="calendar-type-grid">
                {[
                  ["tarea", ListTodo, "Tarea"],
                  ["actividad", Activity, "Actividad"],
                  ["evento", CalendarDays, "Evento"],
                ].map(([type, Icon, label]) => (
                  <button
                    key={type}
                    type="button"
                    className={form.type === type ? "calendar-type-option active" : "calendar-type-option"}
                    onClick={() => setForm((previous) => ({ ...previous, type }))}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="calendar-form-grid">
                <label>
                  <span>Título</span>
                  <input required value={form.titulo} onChange={(event) => setForm({ ...form, titulo: event.target.value })} placeholder="Ej. Inspección de ganado" />
                </label>

                {(form.type === "tarea" || form.type === "actividad") && (
                  <label>
                    <span>Activo relacionado</span>
                    <select required value={form.activoId} onChange={(event) => setForm({ ...form, activoId: event.target.value })}>
                      <option value="">Seleccione un activo</option>
                      {data.activos.map((activo) => <option key={activo.id} value={activo.id}>{activo.codigo || activo.id} · {activo.nombre}</option>)}
                    </select>
                  </label>
                )}

                {(form.type === "tarea" || form.type === "actividad") && (
                  <label>
                    <span>Responsable / recurso</span>
                    <select
                      required
                      value={form.responsableId}
                      onChange={(event) => setForm({ ...form, responsableId: event.target.value })}
                    >
                      <option value="">Seleccione un responsable</option>
                      {usuarios.map((usuario) => (
                        <option key={usuario.id} value={usuario.id}>
                          {usuario.nombre} · {usuario.rol}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  <span>Fecha</span>
                  <input required type="date" value={form.fecha} onChange={(event) => setForm({ ...form, fecha: event.target.value })} />
                </label>

                <label>
                  <span>Hora de inicio</span>
                  <input type="time" value={form.horaInicio} onChange={(event) => setForm({ ...form, horaInicio: event.target.value })} />
                </label>

                <label>
                  <span>Hora de finalización</span>
                  <input type="time" value={form.horaFin} onChange={(event) => setForm({ ...form, horaFin: event.target.value })} />
                </label>

                <label>
                  <span>Prioridad</span>
                  <select value={form.prioridad} onChange={(event) => setForm({ ...form, prioridad: event.target.value })}>
                    <option>Baja</option>
                    <option>Media</option>
                    <option>Alta</option>
                    <option>Crítica</option>
                  </select>
                </label>

                <label className="calendar-form-grid__full">
                  <span>Descripción / observación</span>
                  <textarea rows="4" value={form.descripcion} onChange={(event) => setForm({ ...form, descripcion: event.target.value })} placeholder="Información necesaria para la programación" />
                </label>
              </div>

              <div className="calendar-form-note">
                <ClipboardList size={17} />
                <p>
                  Las tareas y actividades se registran en sus módulos de dominio y quedan visibles aquí como programación transversal. El responsable se conserva para seguimiento de carga y ejecución. Las rutinas continúan gestionándose desde MAKE.
                </p>
              </div>

              <footer className="calendar-modal__footer">
                <button type="button" className="calendar-secondary-button" onClick={() => setShowCreate(false)}>Cancelar</button>
                <button type="submit" className="calendar-primary-button"><Plus size={17} /> Programar</button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
