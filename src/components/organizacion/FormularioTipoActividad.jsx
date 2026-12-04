import { useMemo, useState } from "react";
import "./FormularioProceso.css";
import { obtenerProcesos } from "../../services/organizationService";

/**
 * Formulario de Actividad.
 * El código es automático y una actividad puede pertenecer a
 * uno o varios procesos empresariales (OR-06).
 */
export default function FormularioTipoActividad({
    tipoActividad = null,
    modo = "crear",
    onGuardar,
    onCancelar,
}) {
    const soloLectura = modo === "ver";

    const [formulario, setFormulario] = useState(() => ({
        nombre: tipoActividad?.name ?? "",
        procesoIds: tipoActividad?.processIds ?? [tipoActividad?.processId].filter(Boolean),
        descripcion: tipoActividad?.description ?? "",
        estado: tipoActividad ? (tipoActividad.active ? "Activo" : "Inactivo") : "Activo",
    }));

    const procesos = useMemo(() => obtenerProcesos().filter((proceso) => proceso.active !== false), []);

    const actualizar = ({ target }) => {
        setFormulario((prev) => ({ ...prev, [target.name]: target.value }));
    };

    const alternarProceso = (id) => {
        setFormulario((prev) => ({
            ...prev,
            procesoIds: prev.procesoIds.includes(id) ? prev.procesoIds.filter((item) => item !== id) : [...prev.procesoIds, id],
        }));
    };

    const enviar = (e) => {
        e.preventDefault();
        if (!formulario.procesoIds.length) {
            alert("Seleccione al menos un proceso.");
            return;
        }
        onGuardar(formulario);
    };

    return (
        <form className="formulario-proceso" onSubmit={enviar}>
            <div className="formulario-grid">
                <div className="campo">
                    <label>Código</label>
                    <input value={tipoActividad?.code ?? "Se genera al guardar"} disabled />
                </div>

                <div className="campo">
                    <label>Nombre</label>
                    <input name="nombre" value={formulario.nombre} onChange={actualizar} disabled={soloLectura} required />
                </div>

                <div className="campo campo-completo">
                    <label>Procesos relacionados</label>
                    <div className="lista-seleccion">
                        {procesos.map((proceso) => (
                            <label key={proceso.id} className="opcion-seleccion">
                                <input
                                    type="checkbox"
                                    checked={formulario.procesoIds.includes(proceso.id)}
                                    onChange={() => alternarProceso(proceso.id)}
                                    disabled={soloLectura}
                                />
                                <span>{proceso.code} · {proceso.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="campo">
                    <label>Estado</label>
                    <select name="estado" value={formulario.estado} disabled={soloLectura} onChange={actualizar}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                    </select>
                </div>

                <div className="campo campo-completo">
                    <label>Descripción</label>
                    <textarea name="descripcion" value={formulario.descripcion} disabled={soloLectura} onChange={actualizar} />
                </div>
            </div>

            <div className="acciones-formulario">
                <button type="button" className="btn-cancelar" onClick={onCancelar}>
                    {soloLectura ? "Cerrar" : "Cancelar"}
                </button>
                {!soloLectura && (
                    <button type="submit" className="btn-guardar">
                        {modo === "editar" ? "Actualizar" : "Guardar"}
                    </button>
                )}
            </div>
        </form>
    );
}
