import { useMemo, useState } from "react";
import { Check, LockKeyhole, RotateCcw, Save, ShieldCheck } from "lucide-react";
import { obtenerRoles } from "../../services/organizationService";
import { contarPermisos, esSuperusuario, guardarPermisosRol, obtenerPermisosRol } from "../../services/permissionService";
import { obtenerUsuarioSesion } from "../../services/sessionManager";
import "../../styles/organizacionPermissions.css";

const ACTIONS = ["ver", "crear", "editar", "desactivar", "exportar"];
const LABELS = { ver: "Ver", crear: "Crear", editar: "Editar", desactivar: "Desactivar", exportar: "Exportar" };

export default function PermisosCard() {
  const session = obtenerUsuarioSesion();
  const [roles, setRoles] = useState(() => obtenerRoles());
  const [roleId, setRoleId] = useState(() => roles[0]?.id ?? "");
  const [permissions, setPermissions] = useState(() => structuredClone(obtenerPermisosRol(roles[0]?.id)));
  const [saved, setSaved] = useState(true);
  const editable = esSuperusuario(session?.rol);
  const role = useMemo(() => roles.find((item) => String(item.id) === String(roleId)), [roles, roleId]);

  const selectRole = (id) => {
    setRoleId(id);
    setPermissions(structuredClone(obtenerPermisosRol(id)));
    setSaved(true);
  };

  const toggle = (moduleName, action) => {
    if (!editable) return;
    setPermissions((current) => current.map((item) => item.modulo === moduleName ? { ...item, [action]: !item[action] } : item));
    setSaved(false);
  };

  const reset = () => {
    setPermissions(structuredClone(obtenerPermisosRol(roleId)));
    setSaved(true);
  };

  const save = () => {
    try {
      guardarPermisosRol(roleId, permissions);
      setRoles(obtenerRoles());
      setSaved(true);
      window.dispatchEvent(new Event("ganus-permissions-updated"));
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <section className="permissions-card">
      <div className="permissions-card__header">
        <div>
          <span className="permissions-kicker">Seguridad / RBAC</span>
          <h2>Permisos por rol</h2>
          <p>Los roles son predefinidos. El Superusuario administra únicamente la matriz de autorización.</p>
        </div>
        <div className={`permissions-mode ${editable ? "is-admin" : "is-readonly"}`}>
          {editable ? <ShieldCheck size={17} /> : <LockKeyhole size={17} />}
          <span>{editable ? "Modo Superusuario" : "Solo consulta"}</span>
        </div>
      </div>

      <div className="permissions-toolbar">
        <div className="permissions-role-select">
          <label htmlFor="permissions-role">Rol</label>
          <select id="permissions-role" value={roleId} onChange={(event) => selectRole(event.target.value)}>
            {roles.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
          </select>
        </div>
        <div className="permissions-role-summary">
          <div><span>Estado</span><strong>{role?.estado ?? "-"}</strong></div>
          <div><span>Permisos activos</span><strong>{contarPermisos(permissions)}</strong></div>
          <div><span>Usuarios</span><strong>{role?.totalUsuarios ?? 0}</strong></div>
        </div>
      </div>

      {!editable && <div className="permissions-notice"><LockKeyhole size={16} /><span>Solo el Superusuario puede marcar o desmarcar permisos. Los demás roles consultan la configuración sin modificarla.</span></div>}

      <div className="permissions-table-wrap">
        <table className="permissions-table">
          <thead>
            <tr><th>Módulo</th>{ACTIONS.map((action) => <th key={action}>{LABELS[action]}</th>)}</tr>
          </thead>
          <tbody>
            {permissions.map((item) => (
              <tr key={item.modulo}>
                <td><strong>{item.modulo}</strong>{item.modulo === "Roles" && <small>Catálogo controlado por Superusuario</small>}</td>
                {ACTIONS.map((action) => {
                  const checked = Boolean(item[action]);
                  return <td key={action}>
                    <button type="button" className={`permission-checkbox ${checked ? "checked" : ""}`} disabled={!editable || (item.modulo === "Roles" && action !== "ver")} onClick={() => toggle(item.modulo, action)} aria-label={`${LABELS[action]} ${item.modulo}`}>
                      {checked && <Check size={15} strokeWidth={3} />}
                    </button>
                  </td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="permissions-footer">
        <div className="permissions-footnote"><LockKeyhole size={15} /> Los roles no pueden crearse, eliminarse ni editarse desde esta pantalla.</div>
        {editable && <div className="permissions-actions"><button className="permissions-secondary" type="button" onClick={reset}><RotateCcw size={16} />Restablecer</button><button className="permissions-primary" type="button" onClick={save} disabled={saved}><Save size={16} />Guardar cambios</button></div>}
      </div>
    </section>
  );
}
