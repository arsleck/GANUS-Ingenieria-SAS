import { useState } from "react";
import roles from "../../data/roles";
import {
    obtenerGrupos,
    obtenerFincas,
} from "../../services/organizationService";

import "./FormularioGrupo.css";

/**
 * ==========================================================
 * Componente: FormularioUsuario
 * Módulo: Organización
 *
 * Responsabilidad:
 * Formulario reutilizable para crear y editar usuarios.
 *
 * Reglas:
 * - Al crear se define el usuario de acceso y una contraseña
 *   inicial; el usuario la cambia en su primer ingreso.
 * - Al editar, el Grupo Empresarial y el usuario de acceso
 *   son de solo lectura. La finca solo puede cambiarse por
 *   otra del mismo grupo y el rol se elige del catálogo.
 * ==========================================================
 */

const ROLES_CLIENTE = roles.filter((rol) => !rol.interno && rol.nombre !== "Superusuario");

const estadoInicial = (usuario) => ({
    nombre: usuario?.nombre ?? "",
    correo: usuario?.correo ?? "",
    usuario: usuario?.usuario ?? "",
    password: "",
    grupoEmpresarial: usuario?.grupoEmpresarial ?? "",
    finca: usuario?.finca ?? "",
    rol: usuario?.rol ?? "",
    estado: usuario?.estado ?? "Activo",
});

const FormularioUsuario = ({
    usuario = null,
    onGuardar,
    onCancelar,
}) => {

    const esEdicion = Boolean(usuario);
    const [formulario, setFormulario] = useState(() => estadoInicial(usuario));

    const gruposEmpresariales = obtenerGrupos();
    const fincasDelGrupo = obtenerFincas().filter((finca) =>
        formulario.grupoEmpresarial
            ? finca.grupoEmpresarial === formulario.grupoEmpresarial
            : !finca.grupoEmpresarial
    );

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setFormulario((prev) =>
            name === "grupoEmpresarial"
                ? { ...prev, grupoEmpresarial: value, finca: "" }
                : { ...prev, [name]: value }
        );
    };

    const manejarSubmit = (e) => {
        e.preventDefault();
        const { password, ...datos } = formulario;
        onGuardar(esEdicion ? datos : { ...datos, password });
    };

    return (
        <div className="formulario-grupo">
            <form onSubmit={manejarSubmit}>

                <div className="campo">
                    <label>Nombre completo</label>
                    <input type="text" name="nombre" value={formulario.nombre} onChange={manejarCambio} required />
                </div>

                <div className="campo">
                    <label>Correo electrónico</label>
                    <input type="email" name="correo" value={formulario.correo} onChange={manejarCambio} required />
                </div>

                <div className="campo">
                    <label>Usuario de acceso</label>
                    <input
                        type="text"
                        name="usuario"
                        value={formulario.usuario}
                        onChange={manejarCambio}
                        required
                        readOnly={esEdicion}
                        autoComplete="off"
                    />
                </div>

                {!esEdicion && (
                    <div className="campo">
                        <label>Contraseña inicial</label>
                        <input
                            type="password"
                            name="password"
                            value={formulario.password}
                            onChange={manejarCambio}
                            required
                            minLength={6}
                            autoComplete="new-password"
                        />
                        <small>El usuario deberá cambiarla en su primer ingreso.</small>
                    </div>
                )}

                <div className="campo">
                    <label>Grupo Empresarial</label>
                    <select
                        name="grupoEmpresarial"
                        value={formulario.grupoEmpresarial}
                        onChange={manejarCambio}
                        disabled={esEdicion}
                    >
                        <option value="">Sin Grupo Empresarial</option>
                        {gruposEmpresariales.map((grupo) => (
                            <option key={grupo.id} value={grupo.nombre}>{grupo.nombre}</option>
                        ))}
                    </select>
                    {esEdicion && <small>El Grupo Empresarial no se modifica desde la edición del usuario.</small>}
                </div>

                <div className="campo">
                    <label>Finca</label>
                    <select name="finca" value={formulario.finca} onChange={manejarCambio}>
                        <option value="">Sin finca asignada</option>
                        {fincasDelGrupo.map((finca) => (
                            <option key={finca.id} value={finca.nombre}>{finca.nombre}</option>
                        ))}
                    </select>
                </div>

                <div className="campo">
                    <label>Rol</label>
                    <select name="rol" value={formulario.rol} onChange={manejarCambio} required>
                        <option value="">Seleccione un rol</option>
                        {ROLES_CLIENTE.map((rol) => (
                            <option key={rol.id} value={rol.nombre}>{rol.nombre}</option>
                        ))}
                    </select>
                </div>

                <div className="campo">
                    <label>Estado</label>
                    <select name="estado" value={formulario.estado} onChange={manejarCambio}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                    </select>
                </div>

                <div className="acciones">
                    <button type="button" className="btn-cancelar" onClick={onCancelar}>Cancelar</button>
                    <button type="submit" className="btn-guardar">Guardar</button>
                </div>

            </form>
        </div>
    );
};

export default FormularioUsuario;
