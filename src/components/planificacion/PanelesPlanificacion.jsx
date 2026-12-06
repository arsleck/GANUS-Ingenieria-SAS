import { AlertTriangle, CalendarCheck, CheckCircle2, ClipboardList, Gauge, Loader, Plus } from "lucide-react";

/**
 * Alertas operativas reportadas en campo (PL-07). Llegan a
 * Planificación para gestionarse como tareas.
 */
export function AlertasCampoPanel({ alertas, activos, onGenerarTarea }) {
  const nombreActivo = (id) => activos.find((activo) => activo.id === id)?.nombre;
  return (
    <section className="plan-card plan-alertas">
      <header>
        <h3>Alertas operativas en campo</h3>
        <span className="plan-badge">{alertas.length}</span>
      </header>
      {alertas.length ? (
        <ul>
          {[...alertas].sort((x, y) => String(y.fechaGeneracion).localeCompare(String(x.fechaGeneracion))).slice(0, 6).map((alerta) => (
            <li key={alerta.id}>
              <AlertTriangle size={17} className={`plan-alerta--${alerta.prioridad}`} />
              <div>
                <strong>{alerta.titulo}</strong>
                <small>{[nombreActivo(alerta.activoId), alerta.fechaGeneracion, alerta.prioridad, alerta.reportadaPor && `Reportó ${alerta.reportadaPor}`, alerta.evidencias?.length && `${alerta.evidencias.length} evidencia(s)`].filter(Boolean).join(" · ")}</small>
              </div>
              {onGenerarTarea && (
                <button type="button" className="plan-btn plan-btn--suave" onClick={() => onGenerarTarea(alerta)} title="Generar tarea desde la alerta">
                  <Plus size={14} /> Tarea
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : <p className="plan-vacio">No hay alertas pendientes.</p>}
      {alertas.length > 6 && <small className="plan-ayuda">y {alertas.length - 6} alerta(s) más</small>}
    </section>
  );
}

/** Resumen de planificación de los próximos 7 días (PL-01). */
export function ResumenPlanificacion({ resumen }) {
  const tarjetas = [
    { titulo: "Programadas (7 días)", valor: resumen.programadas, icono: CalendarCheck },
    { titulo: "Críticas", valor: resumen.criticas, icono: AlertTriangle, clase: "critica" },
    { titulo: "Pendientes por ejecutar", valor: resumen.pendientes, icono: ClipboardList },
    { titulo: "En proceso", valor: resumen.enProceso, icono: Loader },
    { titulo: "Completadas", valor: resumen.completadas, icono: CheckCircle2 },
    { titulo: "Cumplimiento", valor: `${resumen.cumplimiento}%`, icono: Gauge },
  ];
  return (
    <section className="plan-resumen">
      {tarjetas.map(({ titulo, valor, icono: Icono, clase }) => (
        <article key={titulo} className={`plan-card plan-kpi ${clase ? `plan-kpi--${clase}` : ""}`}>
          <Icono size={20} />
          <div><span>{titulo}</span><strong>{valor}</strong></div>
        </article>
      ))}
    </section>
  );
}
