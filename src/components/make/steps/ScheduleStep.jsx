import { CalendarClock, Repeat2 } from "lucide-react";
import { FREQUENCY_UNITS, WEEK_DAYS } from "../../../constants/fieldEngineConstants";

export default function ScheduleStep({ routine, setRoutine }) {
  const schedule = {
    enabled: true,
    startDate: "",
    frequency: 1,
    unit: "days",
    repeat: true,
    specificDays: [],
    endDate: "",
    maxExecutions: "",
    time: "",
    ...(routine.schedule || {}),
  };

  const handleChange = (field, value) => {
    setRoutine((previous) => ({
      ...previous,
      schedule: {
        ...schedule,
        [field]: value,
      },
    }));
  };

  const toggleDay = (dayId) => {
    const selectedDays = schedule.specificDays || [];
    const nextDays = selectedDays.includes(dayId)
      ? selectedDays.filter((id) => id !== dayId)
      : [...selectedDays, dayId];

    handleChange("specificDays", nextDays);
  };

  return (
    <section className="make-step">
      <div className="step-section-header">
        <div className="step-section-icon">
          <CalendarClock size={22} />
        </div>
        <div>
          <h3>Programación de la rutina</h3>
          <p>
            Defina la fecha inicial, recurrencia y hora con las que MAKE generará la ejecución operativa.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Fecha de inicio</label>
          <input
            type="date"
            required
            value={schedule.startDate || ""}
            onChange={(event) => handleChange("startDate", event.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Hora de ejecución</label>
          <input
            type="time"
            value={schedule.time || ""}
            onChange={(event) => handleChange("time", event.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Repetir cada</label>
          <input
            type="number"
            min="1"
            value={schedule.frequency || 1}
            onChange={(event) => handleChange("frequency", Number(event.target.value))}
          />
        </div>

        <div className="form-group">
          <label>Unidad de frecuencia</label>
          <select
            value={schedule.unit || "days"}
            onChange={(event) => handleChange("unit", event.target.value)}
          >
            {FREQUENCY_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Fecha de finalización</label>
          <input
            type="date"
            value={schedule.endDate || ""}
            onChange={(event) => handleChange("endDate", event.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Máximo de ejecuciones</label>
          <input
            type="number"
            min="1"
            value={schedule.maxExecutions || ""}
            onChange={(event) => handleChange("maxExecutions", event.target.value)}
            placeholder="Sin límite"
          />
        </div>
      </div>

      <label className="fe-checkbox-row make-schedule-repeat">
        <input
          type="checkbox"
          checked={schedule.repeat !== false}
          onChange={(event) => handleChange("repeat", event.target.checked)}
        />
        <span>
          <strong><Repeat2 size={17} /> Repetición activa</strong>
          <small>Conserve la programación recurrente definida para la rutina.</small>
        </span>
      </label>

      {schedule.repeat !== false && (
        <div className="make-specific-days">
          <div>
            <strong>Días específicos</strong>
            <small>Opcional. Si no selecciona días, se aplica la frecuencia configurada.</small>
          </div>
          <div className="make-week-days">
            {WEEK_DAYS.map((day) => {
              const selected = schedule.specificDays?.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  className={selected ? "selected" : ""}
                  onClick={() => toggleDay(day.id)}
                  title={day.name}
                >
                  {day.shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
