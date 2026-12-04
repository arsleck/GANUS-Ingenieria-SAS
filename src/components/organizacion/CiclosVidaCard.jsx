/**
 * ==========================================================
 * Componente: CiclosVidaCard
 * Módulo: Organización
 *
 * Responsabilidad:
 * Configurar ciclos de vida por nombre y etapas, cada una con
 * su duración en días y el tratamiento asociado (OR-06).
 * ==========================================================
 */

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import PrimaryButton from "../common/PrimaryButton";
import DataTable from "../common/DataTable";
import ActionButtons from "../common/ActionButtons";
import Modal from "../common/Modal";

import {
    obtenerCiclosVida,
    guardarCicloVida,
    desactivarCicloVida,
} from "../../services/organizationService";

import "./GrupoEmpresarialCard.css";
import "./FormularioGrupo.css";

const etapaVacia = { nombre: "", duracionDias: 30, tratamiento: "" };

function FormularioCiclo({ ciclo, onGuardar, onCancelar }) {
    const [formulario, setFormulario] = useState(() => ({
        nombre: ciclo?.nombre ?? "",
        categoria: ciclo?.categoria ?? "",
        estado: ciclo && !ciclo.activo ? "Inactivo" : "Activo",
        etapas: ciclo?.etapas?.length ? structuredClone(ciclo.etapas) : [{ ...etapaVacia }],
    }));

    const cambiar = (e) => setFormulario((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const cambiarEtapa = (indice, campo, valor) => {
        setFormulario((prev) => ({
            ...prev,
            etapas: prev.etapas.map((etapa, i) => (i === indice ? { ...etapa, [campo]: valor } : etapa)),
        }));
    };

    const total = formulario.etapas.reduce((suma, etapa) => suma + (Number(etapa.duracionDias) || 0), 0);

    return (
        <div className="formulario-grupo">
            <form onSubmit={(e) => { e.preventDefault(); onGuardar(formulario); }}>
                <div className="form-grid-2">
                    <div className="campo">
                        <label>Nombre del ciclo</label>
                        <input name="nombre" value={formulario.nombre} onChange={cambiar} required placeholder="Ej. Ciclo de ceba bovina" />
                    </div>
                    <div className="campo">
                        <label>Aplica a</label>
                        <input name="categoria" value={formulario.categoria} onChange={cambiar} placeholder="Ej. Bovino" />
                    </div>
                </div>

                <div className="form-section-intro compact">
                    <span className="form-section-kicker">Etapas</span>
                    <p>Duración total: {total} días.</p>
                </div>

                {formulario.etapas.map((etapa, indice) => (
                    <div key={indice} className="ciclo-etapa">
                        <span className="ciclo-etapa__orden">{indice + 1}</span>
                        <input aria-label="Nombre de la etapa" placeholder="Etapa" value={etapa.nombre} onChange={(e) => cambiarEtapa(indice, "nombre", e.target.value)} required />
                        <input aria-label="Duración en días" type="number" min="1" value={etapa.duracionDias} onChange={(e) => cambiarEtapa(indice, "duracionDias", e.target.value)} required />
                        <input aria-label="Tratamiento" placeholder="Tratamiento" value={etapa.tratamiento} onChange={(e) => cambiarEtapa(indice, "tratamiento", e.target.value)} />
                        <button
                            type="button"
                            className="ciclo-etapa__quitar"
                            onClick={() => setFormulario((prev) => ({ ...prev, etapas: prev.etapas.filter((_, i) => i !== indice) }))}
                            disabled={formulario.etapas.length === 1}
                            aria-label="Quitar etapa"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}

                <button
                    type="button"
                    className="ciclo-etapa__agregar"
                    onClick={() => setFormulario((prev) => ({ ...prev, etapas: [...prev.etapas, { ...etapaVacia }] }))}
                >
                    <Plus size={15} /> Agregar etapa
                </button>

                <div className="campo">
                    <label>Estado</label>
                    <select name="estado" value={formulario.estado} onChange={cambiar}>
                        <option>Activo</option>
                        <option>Inactivo</option>
                    </select>
                </div>

                <div className="acciones">
                    <button type="button" className="btn-cancelar" onClick={onCancelar}>Cancelar</button>
                    <button type="submit" className="btn-guardar">Guardar ciclo</button>
                </div>
            </form>
        </div>
    );
}

export default function CiclosVidaCard() {
    const [ciclos, setCiclos] = useState(() => obtenerCiclosVida());
    const [editando, setEditando] = useState(null);
    const [abierto, setAbierto] = useState(false);

    const cerrar = () => { setAbierto(false); setEditando(null); };

    const guardar = (datos) => {
        try {
            guardarCicloVida(datos, editando?.id ?? null);
            setCiclos(obtenerCiclosVida());
            cerrar();
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <section className="grupo-card">
            <div className="grupo-header">
                <div>
                    <h2>Ciclos de vida</h2>
                    <p>Configure las etapas por las que pasan los activos, con su duración y tratamiento. Se usan como contexto en la planificación de tareas.</p>
                </div>
            </div>

            <div className="grupo-toolbar">
                <PrimaryButton onClick={() => { setEditando(null); setAbierto(true); }}>Nuevo ciclo</PrimaryButton>
            </div>

            <DataTable
                columns={["Código", "Nombre", "Aplica a", "Etapas", "Duración", "Estado", "Acciones"]}
                rows={ciclos.map((ciclo) => ({
                    codigo: ciclo.code,
                    nombre: ciclo.nombre,
                    categoria: ciclo.categoria || "-",
                    etapas: ciclo.etapas.map((etapa) => etapa.nombre).join(" → "),
                    duracion: `${ciclo.etapas.reduce((suma, etapa) => suma + etapa.duracionDias, 0)} días`,
                    estado: ciclo.activo ? "Activo" : "Inactivo",
                    acciones: (
                        <ActionButtons
                            onEdit={() => { setEditando(ciclo); setAbierto(true); }}
                            onDelete={ciclo.activo ? () => { desactivarCicloVida(ciclo.id); setCiclos(obtenerCiclosVida()); } : undefined}
                        />
                    ),
                }))}
            />

            <Modal isOpen={abierto} titulo={editando ? "Editar ciclo de vida" : "Nuevo ciclo de vida"} onClose={cerrar}>
                <FormularioCiclo ciclo={editando} onGuardar={guardar} onCancelar={cerrar} />
            </Modal>
        </section>
    );
}
