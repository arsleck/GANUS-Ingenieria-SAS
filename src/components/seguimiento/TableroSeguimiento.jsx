import { AlertTriangle, CheckCircle2, ClipboardList, Clock, Loader, Users } from "lucide-react";

import { ESTADOS } from "../../services/planificacionService";

/** Tarjeta de seguimiento (SO-01) y cumplimiento (SO-02). */
export function TarjetasSeguimiento({ indicadores }) {
  const tarjetas = [
    { titulo: "Total tareas", valor: indicadores.total, icono: ClipboardList },
    { titulo: "Vencidas", valor: indicadores.vencidas, icono: AlertTriangle, clase: "critica" },
    { titulo: "En curso", valor: indicadores.enCurso, icono: Loader },
    { titulo: "Pendientes", valor: indicadores.pendientes, icono: Clock },
  ];
  return (
    <section className="seg-tarjetas">
      {tarjetas.map(({ titulo, valor, icono: Icono, clase }) => (
        <article key={titulo} className={`plan-card plan-kpi ${clase ? `plan-kpi--${clase}` : ""}`}>
          <Icono size={22} />
          <div><span>{titulo}</span><strong>{valor}</strong></div>
        </article>
      ))}
      <article className="plan-card seg-cumplimiento">
        <div className="seg-cumplimiento__cabecera">
          <CheckCircle2 size={22} />
          <div>
            <span>Cumplimiento</span>
            <strong>{indicadores.cumplimiento}%</strong>
          </div>
        </div>
        <div className="plan-progreso"><span style={{ width: `${indicadores.cumplimiento}%` }} /></div>
        <small>{indicadores.completadas} ejecutadas de {indicadores.total} tareas · cobertura de activos {indicadores.cobertura}% ({indicadores.capturas}/{indicadores.activosPlaneados})</small>
      </article>
    </section>
  );
}

const COLUMNAS = [
  { titulo: "Programada", filtro: (t) => t.estado === ESTADOS.PROGRAMADA },
  { titulo: "Pendiente en campo", filtro: (t) => t.estado === ESTADOS.DISPONIBLE },
  { titulo: "En ejecución", filtro: (t) => t.estado === ESTADOS.EN_EJECUCION },
  { titulo: "Completada", filtro: (t) => t.estado === ESTADOS.COMPLETADA },
];

/** Tablero de tareas por estado; cada tarjeta abre la consulta (SO-03). */
export function KanbanTareas({ tareas, onSeleccionar }) {
  return (
    <section className="plan-card seg-kanban">
      <header><h3>Tablero de tareas operativas</h3><span>{tareas.length} tarea(s)</span></header>
      <div className="seg-kanban__columnas">
        {COLUMNAS.map((columna) => {
          const propias = tareas.filter(columna.filtro);
          return (
            <div key={columna.titulo} className="seg-columna">
              <div className="seg-columna__titulo">{columna.titulo} <span>{propias.length}</span></div>
              {propias.map((tarea) => (
                <button type="button" key={tarea.id} className={`seg-tarjeta ${tarea.vencida ? "seg-tarjeta--vencida" : ""}`} onClick={() => onSeleccionar(tarea)}>
                  <div className="seg-tarjeta__cabecera">
                    <strong>{tarea.nombre}</strong>
                    <span className={`plan-prioridad plan-prioridad--${tarea.prioridad}`}>{tarea.prioridad}</span>
                  </div>
                  <small>{tarea.codigo} · {tarea.tipo} · {tarea.formularioNombre}</small>
                  <small><Users size={11} /> {tarea.avance.ejecutados}/{tarea.avance.total} activos · {tarea.recursoNombre || "Sin recurso"}</small>
                  <div className="plan-progreso"><span style={{ width: `${tarea.avance.porcentaje}%` }} /></div>
                  <small>{tarea.vencida ? "Vencida · " : "Vence "}{tarea.fechaFin.replace("T", " ")}</small>
                </button>
              ))}
              {!propias.length && <span className="plan-dia__vacio">—</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Cumplimiento por responsable. */
export function CumplimientoRecursos({ filas }) {
  return (
    <section className="plan-card plan-tabla">
      <header><h3>Cumplimiento por responsable</h3></header>
      <div className="plan-tabla__scroll">
        <table>
          <thead><tr><th>Responsable</th><th>Asignadas</th><th>En curso</th><th>Vencidas</th><th>Cumplimiento</th></tr></thead>
          <tbody>
            {filas.map((fila) => (
              <tr key={fila.recurso}>
                <td>{fila.recurso}</td>
                <td>{fila.total}</td>
                <td>{fila.enCurso}</td>
                <td>{fila.vencidas}</td>
                <td>
                  <div className="seg-barra"><div className="plan-progreso"><span style={{ width: `${fila.cumplimiento}%` }} /></div>{fila.cumplimiento}%</div>
                </td>
              </tr>
            ))}
            {!filas.length && <tr><td colSpan={5} className="plan-vacio">Sin tareas en seguimiento.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
