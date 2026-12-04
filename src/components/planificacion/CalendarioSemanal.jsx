import { ChevronLeft, ChevronRight, CalendarDays, Users } from "lucide-react";

import { fechaLocal, inicioDeSemana } from "../../services/planificacionService";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];


const claseEstado = (tarea) => (tarea.vencida ? "vencida" : tarea.estado.split(" ")[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""));

/**
 * Calendario semanal de Planificación (PL-01): muestra todas las
 * tareas asignadas a los recursos, un día por columna. Una tarea de
 * varios días aparece en cada uno de ellos.
 */
export default function CalendarioSemanal({ tareas, semana, onCambiarSemana, onSeleccionar }) {
  const dias = Array.from({ length: 7 }, (_, i) => {
    const dia = new Date(semana);
    dia.setDate(dia.getDate() + i);
    return dia;
  });
  const fin = dias[6];
  const hoy = fechaLocal().slice(0, 10);
  const titulo = `${semana.getDate()} ${MESES[semana.getMonth()]} – ${fin.getDate()} ${MESES[fin.getMonth()]} ${fin.getFullYear()}`;

  const tareasDelDia = (dia) => {
    const clave = fechaLocal(dia).slice(0, 10);
    return tareas
      .filter((tarea) => tarea.fechaInicio.slice(0, 10) <= clave && tarea.fechaFin.slice(0, 10) >= clave)
      .sort((a, b) => a.fechaInicio.slice(11).localeCompare(b.fechaInicio.slice(11)));
  };

  const mover = (dias) => {
    const nueva = new Date(semana);
    nueva.setDate(nueva.getDate() + dias);
    onCambiarSemana(nueva);
  };

  return (
    <section className="plan-card plan-calendario">
      <header className="plan-calendario__barra">
        <button type="button" className="plan-icono" onClick={() => mover(-7)} aria-label="Semana anterior"><ChevronLeft size={18} /></button>
        <span><CalendarDays size={16} /> {titulo}</span>
        <button type="button" className="plan-icono" onClick={() => mover(7)} aria-label="Semana siguiente"><ChevronRight size={18} /></button>
        <button type="button" className="plan-btn plan-btn--suave" onClick={() => onCambiarSemana(inicioDeSemana())}>Hoy</button>
      </header>

      <div className="plan-semana">
        {dias.map((dia, i) => {
          const clave = fechaLocal(dia).slice(0, 10);
          const delDia = tareasDelDia(dia);
          return (
            <div key={clave} className={`plan-dia ${clave === hoy ? "plan-dia--hoy" : ""}`}>
              <div className="plan-dia__titulo">{DIAS[i]} <strong>{dia.getDate()}</strong></div>
              {delDia.map((tarea) => (
                <button
                  type="button"
                  key={tarea.id}
                  className={`plan-evento plan-evento--${tarea.prioridad} plan-evento--${claseEstado(tarea)}`}
                  onClick={() => onSeleccionar(tarea)}
                  title={`${tarea.codigo} · ${tarea.estado}`}
                >
                  <strong>{tarea.nombre}</strong>
                  <span>{tarea.fechaInicio.slice(11)} – {tarea.fechaFin.slice(11)}</span>
                  <span>{tarea.recursoNombre || "Sin recurso"}</span>
                  <small><Users size={11} /> {tarea.avance.ejecutados}/{tarea.avance.total} · {tarea.vencida ? "Vencida" : tarea.estado}</small>
                </button>
              ))}
              {!delDia.length && <span className="plan-dia__vacio">—</span>}
            </div>
          );
        })}
      </div>

      <footer className="plan-leyenda">
        {["Crítica", "Alta", "Media", "Baja"].map((p) => <span key={p}><i className={`plan-punto plan-punto--${p}`} />{p}</span>)}
        <span><i className="plan-punto plan-punto--borrador" />Borrador</span>
        <span><i className="plan-punto plan-punto--completada" />Completada</span>
        <span><i className="plan-punto plan-punto--vencida" />Vencida</span>
      </footer>
    </section>
  );
}
