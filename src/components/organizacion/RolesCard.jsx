import { useMemo, useState } from "react";
import { Eye, LockKeyhole, Search, ShieldCheck } from "lucide-react";
import { obtenerRoles } from "../../services/organizationService";
import Modal from "../common/Modal";
import VistaRol from "./VistaRol";
import "../../styles/organizacionPermissions.css";

export default function RolesCard() {
  const [roles] = useState(() => obtenerRoles());
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => roles.filter((role) => `${role.nombre} ${role.descripcion} ${role.estado}`.toLowerCase().includes(search.trim().toLowerCase())), [roles, search]);

  return (
    <section className="permissions-card roles-readonly-card">
      <div className="permissions-card__header">
        <div><span className="permissions-kicker">Catálogo de seguridad</span><h2>Roles predefinidos</h2><p>Los roles pertenecen al catálogo controlado por el Superusuario. Aquí se consultan; la asignación a usuarios se realiza desde Usuarios.</p></div>
        <div className="permissions-mode is-readonly"><LockKeyhole size={17} /><span>Catálogo protegido</span></div>
      </div>
      <div className="roles-readonly-toolbar"><label><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar rol" /></label><span>{filtered.length} roles</span></div>
      <div className="roles-readonly-list">
        {filtered.map((role) => <article key={role.id} className="role-readonly-row"><div className="role-readonly-icon"><ShieldCheck size={20} /></div><div className="role-readonly-main"><strong>{role.nombre}</strong><span>{role.descripcion}</span></div><div className="role-readonly-meta"><span>{role.estado}</span><strong>{role.permisos} permisos</strong></div><button type="button" className="role-readonly-view" onClick={() => setSelected(role)}><Eye size={16} />Consultar</button></article>)}
      </div>
      <div className="permissions-footer"><div className="permissions-footnote"><LockKeyhole size={15} /> No hay acciones de crear, editar o eliminar rol en el cliente.</div><span className="role-readonly-note">Superusuario configura permisos, no redefine el catálogo.</span></div>
      <Modal isOpen={Boolean(selected)} titulo="Detalle del rol" onClose={() => setSelected(null)}><VistaRol rol={selected} /></Modal>
    </section>
  );
}
