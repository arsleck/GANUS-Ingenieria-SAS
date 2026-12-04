import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Edit3, MapPinned, Plus, Power, Search, X, CheckCircle2, UsersRound } from "lucide-react";
import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import {
  crearLote,
  actualizarLote,
  desactivarLote,
  obtenerLotes,
} from "../services/loteService";
import { obtenerFincas } from "../services/organizationService";
import "../styles/lotes.css";

const emptyForm = {
  finca: "",
  nombre: "",
  tipo: "Lote",
  capacidad: 0,
  notas: "",
};

const types = ["Lote", "Parcela", "Potrero", "Corral"];

export default function Lotes() {
  const [lots, setLots] = useState(() => obtenerLotes());
  const [farms, setFarms] = useState(() => obtenerFincas());
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const firstInputRef = useRef(null);

  const refresh = useCallback(() => {
    setLots(obtenerLotes());
    setFarms(obtenerFincas());
  }, []);

  useEffect(() => {
    const handler = refresh;
    window.addEventListener("lotes-updated", handler);
    window.addEventListener("fincas-updated", handler);
    return () => {
      window.removeEventListener("lotes-updated", handler);
      window.removeEventListener("fincas-updated", handler);
    };
  }, [refresh]);

  useEffect(() => {
    if (!formOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setFormOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    window.setTimeout(() => firstInputRef.current?.focus(), 80);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [formOpen]);

  const visible = useMemo(
    () => lots.filter((lot) =>
      `${lot.nombre} ${lot.finca} ${lot.tipo} ${lot.estado}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    ),
    [lots, search]
  );

  const activeLots = lots.filter((lot) => lot.estado === "Activo").length;
  const totalCapacity = lots.reduce((total, lot) => total + Number(lot.capacidad || 0), 0);
  const farmsWithLots = new Set(lots.map((lot) => lot.finca).filter(Boolean)).size;

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setSavedMessage("");
    setFormOpen(true);
  };

  const openEdit = (lot) => {
    setEditing(lot);
    setForm({
      finca: lot.finca || "",
      nombre: lot.nombre || "",
      tipo: lot.tipo || "Lote",
      capacidad: Number(lot.capacidad || 0),
      notas: lot.notas || "",
    });
    setFormError("");
    setSavedMessage("");
    setFormOpen(true);
  };

  const save = (event) => {
    event.preventDefault();
    setFormError("");

    const normalizedName = form.nombre.trim();
    const normalizedFarm = form.finca.trim();
    const capacity = Number(form.capacidad);

    if (!normalizedFarm || !normalizedName) {
      setFormError("Seleccione la finca e indique el nombre del lote.");
      return;
    }

    if (!Number.isFinite(capacity) || capacity < 0) {
      setFormError("La capacidad debe ser un valor mayor o igual a cero.");
      return;
    }

    const duplicated = lots.some(
      (lot) =>
        lot.id !== editing?.id &&
        lot.estado === "Activo" &&
        lot.finca === normalizedFarm &&
        lot.nombre.trim().toLowerCase() === normalizedName.toLowerCase()
    );

    if (duplicated) {
      setFormError("Ya existe un lote activo con ese nombre en la finca seleccionada.");
      return;
    }

    const payload = {
      finca: normalizedFarm,
      nombre: normalizedName,
      tipo: form.tipo,
      capacidad,
      notas: form.notas.trim(),
    };

    try {
      if (editing) actualizarLote(editing.id, payload);
      else crearLote(payload);
      refresh();
      setFormOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setSavedMessage(editing ? "Lote actualizado correctamente." : "Lote creado correctamente.");
      window.setTimeout(() => setSavedMessage(""), 2800);
    } catch (error) {
      setFormError(error.message || "No fue posible guardar el lote.");
    }
  };

  const disableLot = (lot) => {
    if (lot.estado !== "Activo") return;
    if (!window.confirm(`¿Desea desactivar el segmento "${lot.nombre}"?`)) return;
    desactivarLote(lot.id);
    refresh();
  };

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="lotes-page">
        <PageHeader
          title="Segmentación de fincas"
          description="Defina la segmentación física de la finca para Inventario, Field Engine, MAKE y Operativo."
          actions={(
            <button className="lotes-primary-button" type="button" onClick={openCreate}>
              <Plus size={17} />
              Nuevo segmento
            </button>
          )}
        />

        {savedMessage && (
          <div className="lotes-toast" role="status">
            <CheckCircle2 size={17} />
            {savedMessage}
          </div>
        )}

        <section className="lotes-summary">
          <article>
            <div className="lotes-summary__icon"><MapPinned size={19} /></div>
            <div><span>Segmentos registrados</span><strong>{lots.length}</strong></div>
          </article>
          <article>
            <div className="lotes-summary__icon"><CheckCircle2 size={19} /></div>
            <div><span>Lotes activos</span><strong>{activeLots}</strong></div>
          </article>
          <article>
            <div className="lotes-summary__icon"><UsersRound size={19} /></div>
            <div><span>Capacidad total</span><strong>{totalCapacity}</strong><small>animales</small></div>
          </article>
          <article>
            <div className="lotes-summary__icon"><MapPinned size={19} /></div>
            <div><span>Fincas con segmentación</span><strong>{farmsWithLots}</strong></div>
          </article>
        </section>

        <section className="lotes-toolbar">
          <label className="lotes-search">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar segmento, finca o tipo"
            />
          </label>
          <span className="lotes-result-count">{visible.length} resultados</span>
        </section>

        <section className="lotes-table-card">
          <div className="lotes-table-card__head">
            <div>
              <span className="lotes-eyebrow">Contexto territorial</span>
              <h2>Segmentación de fincas</h2>
            </div>
            <button type="button" onClick={openCreate}><Plus size={16} /> Nuevo segmento</button>
          </div>

          <div className="lotes-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Segmento</th>
                  <th>Finca</th>
                  <th>Tipo</th>
                  <th>Capacidad</th>
                  <th>Estado</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {visible.map((lot) => (
                  <tr key={lot.id}>
                    <td>
                      <strong>{lot.nombre}</strong>
                      <small>{lot.id}</small>
                    </td>
                    <td>{lot.finca}</td>
                    <td><span className="lot-type">{lot.tipo}</span></td>
                    <td>{Number(lot.capacidad || 0).toLocaleString("es-CO")} animales</td>
                    <td>
                      <span className={lot.estado === "Activo" ? "status-active" : "status-inactive"}>
                        {lot.estado}
                      </span>
                    </td>
                    <td>
                      <div className="lotes-actions">
                        <button type="button" onClick={() => openEdit(lot)} title="Editar segmento" aria-label={`Editar ${lot.nombre}`}>
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => disableLot(lot)}
                          title={lot.estado === "Activo" ? "Desactivar lote" : "Segmento inactivo"}
                          aria-label={lot.estado === "Activo" ? `Desactivar ${lot.nombre}` : `${lot.nombre} inactivo`}
                          disabled={lot.estado !== "Activo"}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visible.length && (
                  <tr>
                    <td colSpan="6" className="lotes-empty">
                      <MapPinned size={28} />
                      <strong>No se encontraron segmentos</strong>
                      <span>Pruebe con otro criterio de búsqueda o cree un nuevo lote.</span>
                      <button type="button" onClick={openCreate}><Plus size={16} /> Crear segmento</button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {formOpen && (
          <div className="lotes-modal" role="dialog" aria-modal="true" aria-labelledby="lotes-modal-title" onMouseDown={() => setFormOpen(false)}>
            <form className="lotes-form" onSubmit={save} onMouseDown={(event) => event.stopPropagation()}>
              <header className="lotes-form__header">
                <div>
                  <span className="lotes-eyebrow">Configuración territorial</span>
                  <h2 id="lotes-modal-title">{editing ? "Editar segmento" : "Nuevo segmento"}</h2>
                  <p>El lote quedará relacionado con la finca seleccionada y estará disponible como contexto operativo.</p>
                </div>
                <button type="button" onClick={() => setFormOpen(false)} title="Cerrar" aria-label="Cerrar"><X size={20} /></button>
              </header>

              {formError && <div className="lotes-form-error">{formError}</div>}

              <div className="lotes-form-grid">
                <label>
                  <span>Finca</span>
                  <select
                    required
                    value={form.finca}
                    onChange={(event) => setForm((current) => ({ ...current, finca: event.target.value }))}
                  >
                    <option value="">Seleccione una finca</option>
                    {farms.map((farm) => <option key={farm.id} value={farm.nombre}>{farm.nombre}</option>)}
                  </select>
                </label>

                <label>
                  <span>Nombre del segmento</span>
                  <input
                    ref={firstInputRef}
                    required
                    value={form.nombre}
                    onChange={(event) => setForm((current) => ({ ...current, nombre: event.target.value }))}
                    placeholder="Ej. Lote Norte"
                  />
                </label>

                <label>
                  <span>Tipo</span>
                  <select value={form.tipo} onChange={(event) => setForm((current) => ({ ...current, tipo: event.target.value }))}>
                    {types.map((type) => <option key={type}>{type}</option>)}
                  </select>
                </label>

                <label>
                  <span>Capacidad de animales</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.capacidad}
                    onChange={(event) => setForm((current) => ({ ...current, capacidad: event.target.value }))}
                  />
                </label>

                <label className="lotes-form-grid__full">
                  <span>Notas</span>
                  <textarea
                    rows="4"
                    value={form.notas}
                    onChange={(event) => setForm((current) => ({ ...current, notas: event.target.value }))}
                    placeholder="Información relevante para la operación del lote"
                  />
                </label>
              </div>

              <footer className="lotes-form__footer">
                <button type="button" className="lotes-secondary-button" onClick={() => setFormOpen(false)}>Cancelar</button>
                <button type="submit" className="lotes-primary-button">
                  {editing ? <CheckCircle2 size={17} /> : <Plus size={17} />}
                  {editing ? "Guardar cambios" : "Crear segmento"}
                </button>
              </footer>
            </form>
          </div>
        )}
      </main>
    </>
  );
}
