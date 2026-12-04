import { AlertTriangle, ChevronRight, ClipboardList, Gauge, ListChecks, Scale, ShoppingBag } from "lucide-react";

import { ESTADOS, PRIORIDADES } from "../../services/planificacionService";

const MOSAICOS = [
  { id: "", nombre: "Todas", icono: ListChecks, clase: "todas" },
  { id: "Crítica", nombre: "Críticas", icono: AlertTriangle, clase: "critica" },
  { id: "Alta", nombre: "Altas", icono: Scale, clase: "alta" },
  { id: "Media", nombre: "Medias", icono: ShoppingBag, clase: "media" },
];

const ORDEN_PRIORIDAD = Object.fromEntries(PRIORIDADES.map((p, i) => [p, i]));

/** Ordena por prioridad y luego por vencimiento más próximo. */
const ordenarTareas = (tareas) =>
  [...tareas].sort((a, b) => ORDEN_PRIORIDAD[a.prioridad] - ORDEN_PRIORIDAD[b.prioridad] || a.fechaFin.localeCompare(b.fechaFin));

const venceTexto = (tarea) => {
  const fin = new Date(tarea.fechaFin);
  const hoy = new Date();
  const hora = tarea.fechaFin.slice(11, 16);
  if (tarea.vencida) return `Vencida ${tarea.fechaFin.slice(0, 10)} ${hora}`;
  if (fin.toDateString() === hoy.toDateString()) return `Vence hoy ${hora}`;
  return `Vence ${tarea.fechaFin.slice(0, 10)} ${hora}`;
};

/**
 * Buzón de tareas (GO-01): el operador ve de inmediato qué debe
 * hacer, agrupado por criticidad, con el progreso del periodo.
 */
export default function BuzonTareas({ usuario, finca, tareas, completadas, prioridad, onPrioridad, onAbrir }) {
  const pendientes = tareas.filter((t) => t.estado === ESTADOS.DISPONIBLE).length;
  const enProceso = tareas.filter((t) => t.estado === ESTADOS.EN_EJECUCION).length;
  const total = tareas.length + completadas;
  const cumplimiento = total ? Math.round((completadas / total) * 100) : 0;
  const conteo = (id) => (id ? tareas.filter((t) => t.prioridad === id).length : tareas.length);
  const visibles = ordenarTareas(prioridad ? tareas.filter((t) => t.prioridad === prioridad) : tareas);

  return (
    <div className="movil-buzon">
      <section className="movil-saludo">
        <div>
          <h2>Hola {usuario?.nombre?.split(" ")[0] ?? ""}</h2>
          <span>{finca || "Sin finca asignada"}</span>
        </div>
        <div className="movil-fecha">
          <small>Hoy</small>
          <strong>{new Date().toLocaleDateString("es-CO", { day: "numeric", month: "short" })}</strong>
        </div>
      </section>

      <section className="movil-tarjeta movil-progreso">
        <h3><Gauge size={16} /> Progreso del periodo</h3>
        <div className="movil-progreso__cifras">
          <div><strong>{total}</strong><span>Asignadas</span></div>
          <div><strong>{pendientes}</strong><span>Pendientes</span></div>
          <div><strong>{enProceso}</strong><span>En proceso</span></div>
          <div><strong>{completadas}</strong><span>Completadas</span></div>
        </div>
        <div className="movil-progreso__barra">
          <span>Cumplimiento</span><strong>{cumplimiento}%</strong>
        </div>
        <div className="plan-progreso"><span style={{ width: `${cumplimiento}%` }} /></div>
      </section>

      <h3 className="movil-subtitulo">Buzón de tareas</h3>
      <div className="movil-mosaicos">
        {MOSAICOS.map(({ id, nombre, icono: Icono, clase }) => (
          <button type="button" key={nombre} className={`movil-mosaico movil-mosaico--${clase} ${prioridad === id ? "activo" : ""}`} onClick={() => onPrioridad(id)}>
            <Icono size={24} />
            <span>{nombre}</span>
            <strong>{conteo(id)}</strong>
          </button>
        ))}
      </div>

      <h3 className="movil-subtitulo">{prioridad ? `Tareas ${prioridad.toLowerCase()}s` : "Mis tareas"} <span>{visibles.length}</span></h3>
      <ul className="movil-lista">
        {visibles.map((tarea) => (
          <li key={tarea.id}>
            <button type="button" onClick={() => onAbrir(tarea)}>
              <ClipboardList size={22} className={`movil-icono--${tarea.prioridad}`} />
              <div className="movil-lista__texto">
                <strong>{tarea.nombre}</strong>
                <span>{tarea.tipo === "Masiva" ? `${tarea.avance.total} activos` : "1 activo"} · {tarea.formularioNombre}</span>
                <small className={tarea.vencida ? "vencida" : ""}>{venceTexto(tarea)}</small>
              </div>
              <div className="movil-lista__avance">
                <span className={`plan-prioridad plan-prioridad--${tarea.prioridad}`}>{tarea.prioridad}</span>
                <small>{tarea.avance.ejecutados} / {tarea.avance.total}</small>
                <div className="plan-progreso"><span style={{ width: `${tarea.avance.porcentaje}%` }} /></div>
              </div>
              <ChevronRight size={18} />
            </button>
          </li>
        ))}
        {!visibles.length && <li className="plan-vacio">No tiene tareas {prioridad ? "con esta prioridad" : "asignadas"} por ahora.</li>}
      </ul>
    </div>
  );
}
