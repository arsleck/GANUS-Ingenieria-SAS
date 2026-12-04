import { CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

/**
 * Tendencia semanal del cumplimiento (SO-02): permite ver si la
 * operación mejora o empeora, no solo la foto del momento.
 */
export default function TendenciaCumplimiento({ semanas }) {
  const conDatos = semanas.filter((semana) => semana.cumplimiento !== null);
  const [anterior, ultima] = conDatos.slice(-2);
  const variacion = anterior && ultima ? ultima.cumplimiento - anterior.cumplimiento : null;
  const Icono = variacion < 0 ? TrendingDown : TrendingUp;

  return (
    <section className="plan-card seg-tendencia">
      <header>
        <div>
          <h3>Tendencia de cumplimiento</h3>
          <small>Tareas que vencían cada semana y se completaron (últimas {semanas.length} semanas)</small>
        </div>
        {variacion !== null && (
          <span className={`seg-variacion ${variacion < 0 ? "baja" : "sube"}`}>
            <Icono size={16} /> {variacion > 0 ? "+" : ""}{variacion} pts vs. semana anterior
          </span>
        )}
      </header>
      {conDatos.length ? (
        <div className="seg-grafica seg-grafica--ancha">
          <Line
            data={{
              labels: semanas.map((semana) => (semana.actual ? "Esta semana" : `Sem. ${semana.etiqueta}`)),
              datasets: [
                {
                  label: "Cumplimiento",
                  data: semanas.map((semana) => semana.cumplimiento),
                  borderColor: "#76b82a",
                  backgroundColor: "rgba(118, 184, 42, 0.12)",
                  fill: true,
                  cubicInterpolationMode: "monotone",
                  spanGaps: true,
                  pointRadius: 4,
                },
                {
                  label: "A tiempo",
                  data: semanas.map((semana) => semana.aTiempo),
                  borderColor: "#082c54",
                  borderDash: [5, 4],
                  cubicInterpolationMode: "monotone",
                  spanGaps: true,
                  pointRadius: 3,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: "index", intersect: false },
              scales: { y: { min: 0, max: 100, ticks: { callback: (valor) => `${valor}%` } } },
              plugins: {
                legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } },
                tooltip: {
                  callbacks: {
                    label: (item) => `${item.dataset.label}: ${item.parsed.y}%`,
                    afterBody: (items) => {
                      const semana = semanas[items[0].dataIndex];
                      return `${semana.completadas} de ${semana.total} tarea(s) completadas`;
                    },
                  },
                },
              },
            }}
          />
        </div>
      ) : (
        <p className="plan-vacio">Aún no hay tareas con vencimiento en las últimas semanas.</p>
      )}
    </section>
  );
}
