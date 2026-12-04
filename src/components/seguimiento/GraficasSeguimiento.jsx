import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const COLORES_ESTADO = ["#98a2b3", "#2e90fa", "#fdb022", "#76b82a", "#d92d20"];
const COLORES_PRIORIDAD = ["#d92d20", "#f79009", "#fdb022", "#12b76a"];
const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

/** Tareas por estado, por prioridad y por proceso. */
export default function GraficasSeguimiento({ datos }) {
  return (
    <section className="seg-graficas">
      <article className="plan-card">
        <h3>Tareas por estado</h3>
        <div className="seg-grafica">
          <Doughnut
            data={{ labels: datos.estados.etiquetas, datasets: [{ data: datos.estados.valores, backgroundColor: COLORES_ESTADO, borderWidth: 0 }] }}
            options={{ ...base, cutout: "62%", plugins: { legend: { display: true, position: "right", labels: { boxWidth: 10, font: { size: 11 } } } } }}
          />
        </div>
      </article>
      <article className="plan-card">
        <h3>Tareas por prioridad</h3>
        <div className="seg-grafica">
          <Bar
            data={{ labels: datos.prioridades.etiquetas, datasets: [{ data: datos.prioridades.valores, backgroundColor: COLORES_PRIORIDAD, borderRadius: 6 }] }}
            options={{ ...base, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }}
          />
        </div>
      </article>
      <article className="plan-card">
        <h3>Tareas por proceso</h3>
        <div className="seg-grafica">
          <Bar
            data={{ labels: datos.procesos.etiquetas, datasets: [{ data: datos.procesos.valores, backgroundColor: "#76b82a", borderRadius: 6 }] }}
            options={{ ...base, indexAxis: "y", scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } }}
          />
        </div>
      </article>
    </section>
  );
}
