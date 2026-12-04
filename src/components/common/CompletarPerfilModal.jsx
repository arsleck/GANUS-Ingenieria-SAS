import { useState } from "react";
import { UserCheck } from "lucide-react";

import { completarPerfilUsuario } from "../../services/organizationService";
import { guardarSesion } from "../../services/sessionService";

import "./Modal.css";
import "../organizacion/FormularioGrupo.css";

/**
 * ==========================================================
 * Componente: CompletarPerfilModal
 *
 * Primer ingreso de un usuario. No se puede cerrar
 * hasta que el usuario actualice sus datos y su contraseña.
 * ==========================================================
 */
export default function CompletarPerfilModal({ usuario, onCompletado }) {

    const [formulario, setFormulario] = useState({
        nombre: usuario.nombre === usuario.usuario ? "" : usuario.nombre,
        correo: "",
        password: "",
        confirmar: "",
    });

    const [error, setError] = useState("");

    const cambiar = (e) => {
        const { name, value } = e.target;
        setFormulario((prev) => ({ ...prev, [name]: value }));
    };

    const guardar = (e) => {
        e.preventDefault();
        setError("");

        if (formulario.password !== formulario.confirmar) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        try {
            const actualizado = completarPerfilUsuario(usuario.id, formulario);
            const sesion = { ...usuario, nombre: actualizado.nombre, debeCompletarPerfil: false };
            guardarSesion(sesion);
            onCompletado(sesion);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-container">
                <div className="modal-header">
                    <h2>
                        <UserCheck size={20} style={{ verticalAlign: "middle", marginRight: 8 }} />
                        Complete sus datos
                    </h2>
                </div>
                <div className="modal-body">
                    <p style={{ marginTop: 0, color: "#5b6b7f" }}>
                        Bienvenido a GANUS. Antes de continuar, actualice su información
                        y defina una nueva contraseña.
                        {usuario.rol === "Administrador" && " Luego podrá crear los usuarios de su operación desde Organización."}
                    </p>
                    <form className="formulario-grupo" onSubmit={guardar}>
                        <div className="campo">
                            <label>Nombre completo</label>
                            <input name="nombre" value={formulario.nombre} onChange={cambiar} required />
                        </div>
                        <div className="campo">
                            <label>Correo electrónico</label>
                            <input type="email" name="correo" value={formulario.correo} onChange={cambiar} required />
                        </div>
                        <div className="campo">
                            <label>Nueva contraseña</label>
                            <input type="password" name="password" value={formulario.password} onChange={cambiar} required minLength={6} />
                        </div>
                        <div className="campo">
                            <label>Confirmar contraseña</label>
                            <input type="password" name="confirmar" value={formulario.confirmar} onChange={cambiar} required minLength={6} />
                        </div>
                        {error && <p style={{ color: "#c0392b", margin: "0 0 12px" }}>{error}</p>}
                        <div className="acciones">
                            <button type="submit" className="btn-guardar">Guardar y continuar</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
