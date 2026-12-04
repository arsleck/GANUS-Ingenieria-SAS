import { useMemo, useState } from "react";
import { getFieldEngineTemplates } from "../../services/fieldEngineService";
import "./FormularioProceso.css";

/**
 * Formulario de Proceso Empresarial.
 * El código es automático y el proceso puede vincular uno o
 * varios formularios de Field Engine (OR-06).
 */
export default function FormularioProceso({
    proceso = null,
    modo = "crear",
    onGuardar,
    onCancelar,
}) {
    const soloLectura = modo === "ver";

    const [formulario, setFormulario] = useState(() => ({
        nombre: proceso?.name ?? "",
        descripcion: proceso?.description ?? "",
        formIds: proceso?.formIds ?? [],
        estado: proceso ? (proceso.active ? "Activo" : "Inactivo") : "Activo",
    }));

    const plantillas = useMemo(() => getFieldEngineTemplates(), []);

    const actualizar = (e) => {
        const { name, value } = e.target;
        setFormulario((prev) => ({ ...prev, [name]: value }));
    };

    const alternarFormulario = (id) => {
        setFormulario((prev) => ({
            ...prev,
            formIds: prev.formIds.includes(id) ? prev.formIds.filter((item) => item !== id) : [...prev.formIds, id],
        }));
    };

    const enviar = (e) => {
        e.preventDefault();
        onGuardar(formulario);
    };

    return (
        <form className="formulario-proceso" onSubmit={enviar}>
            <div className="formulario-grid">
                <div className="campo">
                    <label>Código</label>
                    <input value={proceso?.code ?? "Se genera al guardar"} disabled />
                </div>

                <div className="campo">
                    <label>Nombre</label>
                    <input name="nombre" value={formulario.nombre} onChange={actualizar} disabled={soloLectura} required />
                </div>

                <div className="campo campo-completo">
                    <label>Descripción</label>
                    <textarea name="descripcion" value={formulario.descripcion} onChange={actualizar} disabled={soloLectura} />
                </div>

                <div className="campo campo-completo">
                    <label>Formularios vinculados (Field Engine)</label>
                    {plantillas.length === 0 ? (
                        <small>Aún no hay formularios creados en Field Engine.</small>
                    ) : (
                        <div className="lista-seleccion">
                            {plantillas.map((plantilla) => (
                                <label key={plantilla.id} className="opcion-seleccion">
                                    <input
                                        type="checkbox"
                                        checked={formulario.formIds.includes(plantilla.id)}
                                        onChange={() => alternarFormulario(plantilla.id)}
                                        disabled={soloLectura}
                                    />
                                    <span>{plantilla.code} · {plantilla.name}</span>
                                    <em>{plantilla.state}</em>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                <div className="campo">
                    <label>Estado</label>
                    <select name="estado" value={formulario.estado} onChange={actualizar} disabled={soloLectura}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                    </select>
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
