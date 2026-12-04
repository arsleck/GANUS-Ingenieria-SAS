import { useEffect, useMemo, useState } from "react";
import { obtenerDatosOrganizacion } from "../../services/organizationService";
import "./FormularioGrupo.css";

const TERRITORIAL = {
  Cundinamarca: ["Soacha", "Silvania", "Sibaté", "Fusagasugá", "Facatativá", "Madrid"],
  Boyacá: ["Tunja", "Duitama", "Sogamoso", "Chiquinquirá"],
  Meta: ["Villavicencio", "Acacías", "Restrepo", "Puerto López"],
  Antioquia: ["Medellín", "Rionegro", "Apartadó", "Bello"],
};

const BUSINESS = {
  Agropecuario: {
    Producción: ["Ganadería bovina", "Ganadería de carne", "Ganadería de leche", "Mixto"],
    Servicios: ["Asistencia técnica", "Servicios agropecuarios"],
  },
  Manufactura: { Producción: ["Procesamiento de alimentos", "Transformación"], Servicios: ["Mantenimiento industrial"] },
  Servicios: { Operaciones: ["Servicios generales", "Logística"], Consultoría: ["Consultoría especializada"] },
};

export default function FormularioFinca({ finca = null, onGuardar, onCancelar }) {
  const [formulario, setFormulario] = useState({
    nombre: "", grupoEmpresarial: "", direccion: "", municipio: "", departamento: "",
    latitud: "", longitud: "", negocio: "", sector: "", industria: "", estado: "Activo",
  });
  const [grupos, setGrupos] = useState([]);

  useEffect(() => setGrupos(obtenerDatosOrganizacion()), []);
  useEffect(() => {
    if (finca) setFormulario({
      nombre: finca.nombre ?? "", grupoEmpresarial: finca.grupoEmpresarial ?? "",
      direccion: finca.direccion ?? "", municipio: finca.municipio ?? "", departamento: finca.departamento ?? "",
      latitud: finca.latitud ?? "", longitud: finca.longitud ?? "", negocio: finca.negocio ?? "",
      sector: finca.sector ?? "", industria: finca.industria ?? "", estado: finca.estado ?? "Activo",
    });
  }, [finca]);

  const municipios = TERRITORIAL[formulario.departamento] ?? [];
  const industrias = Object.keys(BUSINESS);
  const sectores = formulario.industria ? Object.keys(BUSINESS[formulario.industria] ?? {}) : [];
  const negocios = formulario.industria && formulario.sector ? (BUSINESS[formulario.industria]?.[formulario.sector] ?? []) : [];
  const grupoLabel = formulario.grupoEmpresarial || "Finca independiente";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormulario((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "departamento") next.municipio = "";
      if (name === "industria") { next.sector = ""; next.negocio = ""; }
      if (name === "sector") next.negocio = "";
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onGuardar(formulario);
  };

  return (
    <div className="formulario-grupo">
      <form onSubmit={handleSubmit}>
        <div className="form-section-intro">
          <span className="form-section-kicker">Contexto maestro</span>
          <h3>Definición de la finca</h3>
          <p>La finca debe quedar vinculada a un Grupo Empresarial para mantener un contexto empresarial único en GANUS.</p>
        </div>

        <div className="campo"><label>Nombre de la finca</label><input name="nombre" value={formulario.nombre} onChange={handleChange} required /></div>

        <div className="campo"><label>Grupo Empresarial *</label>
          <select name="grupoEmpresarial" value={formulario.grupoEmpresarial} onChange={handleChange} required>
            <option value="">Seleccione un Grupo Empresarial</option>
            {grupos.map((grupo) => <option key={grupo.id} value={grupo.nombre}>{grupo.nombre}</option>)}
          </select>
          <small className="form-helper">Contexto actual: {grupoLabel}</small>
        </div>

        <div className="form-grid-2">
          <div className="campo"><label>Departamento</label>
            <select name="departamento" value={formulario.departamento} onChange={handleChange} required>
              <option value="">Seleccione departamento</option>
              {Object.keys(TERRITORIAL).map((dep) => <option key={dep}>{dep}</option>)}
            </select>
          </div>
          <div className="campo"><label>Municipio</label>
            <select name="municipio" value={formulario.municipio} onChange={handleChange} required disabled={!formulario.departamento}>
              <option value="">Seleccione municipio</option>
              {municipios.map((municipio) => <option key={municipio}>{municipio}</option>)}
            </select>
          </div>
        </div>

        <div className="campo"><label>Dirección</label><input name="direccion" value={formulario.direccion} onChange={handleChange} placeholder="Dirección principal de la finca" /></div>

        <div className="form-grid-2">
          <div className="campo"><label>Latitud</label><input name="latitud" value={formulario.latitud} onChange={handleChange} inputMode="decimal" placeholder="4.7110" /></div>
          <div className="campo"><label>Longitud</label><input name="longitud" value={formulario.longitud} onChange={handleChange} inputMode="decimal" placeholder="-74.0721" /></div>
        </div>

        <div className="form-section-intro compact"><span className="form-section-kicker">Perfil de negocio</span><p>Industria, sector y negocio se seleccionan mediante relaciones controladas.</p></div>
        <div className="form-grid-2">
          <div className="campo"><label>Industria</label><select name="industria" value={formulario.industria} onChange={handleChange}><option value="">Seleccione industria</option>{industrias.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="campo"><label>Sector</label><select name="sector" value={formulario.sector} onChange={handleChange} disabled={!formulario.industria}><option value="">Seleccione sector</option>{sectores.map((item) => <option key={item}>{item}</option>)}</select></div>
        </div>
        <div className="campo"><label>Negocio</label><select name="negocio" value={formulario.negocio} onChange={handleChange} disabled={!formulario.sector}><option value="">Seleccione negocio</option>{negocios.map((item) => <option key={item}>{item}</option>)}</select></div>

        <div className="form-section-intro compact"><span className="form-section-kicker">Segmentación física</span><p>La finca puede organizarse por Lote, Parcela, Potrero, Corral u otra ubicación operativa. Estas ubicaciones se administran en Lotes y luego aparecen como opciones al registrar un activo.</p></div>
        <div className="segmentacion-finca-lista" aria-label="Tipos de segmentación física">
          {['Lote', 'Parcela', 'Potrero', 'Corral'].map((tipo) => <span key={tipo}>{tipo}</span>)}
        </div>

        <div className="campo"><label>Estado</label><select name="estado" value={formulario.estado} onChange={handleChange}><option>Activo</option><option>Inactivo</option></select></div>

        <div className="acciones"><button type="button" className="btn-cancelar" onClick={onCancelar}>Cancelar</button><button type="submit" className="btn-guardar">Guardar finca</button></div>
      </form>
    </div>
  );
}
