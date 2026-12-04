import { useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, Mic, ScanLine, X } from "lucide-react";

import DynamicFormRenderer from "../fieldengine/DynamicFormRenderer";
import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";
import { calcularEdad, identificadoresDe } from "../../services/activosService";
import { getFieldEngineCatalogs, getPublishedTemplateById } from "../../services/fieldEngineService";
import { createFieldEngineResponse } from "../../services/fieldEngineResponseService";
import { buscarPorClaves, precargarValores } from "../../services/precargaService";
import { poblacionDeTarea, registrarEjecucion } from "../../services/planificacionService";
import { registrarOperacion } from "../../services/sincronizacionService";
import { escuchar, normalizarClaveDictada, vozDisponible } from "../../services/vozService";

/**
 * Ejecución de una tarea en campo (GO-02, GO-03):
 * identificar el activo por clave (RFID, chapeta, código o voz) →
 * datos precargados → capturar → guardar y siguiente.
 * La búsqueda se limita a la población que definió Planificación.
 */
export default function EjecucionTarea({ tarea, usuario, onVolver }) {
  const formulario = getPublishedTemplateById(tarea.formularioId);
  const catalogos = useMemo(() => getFieldEngineCatalogs(), []);
  const poblacion = useMemo(() => poblacionDeTarea(tarea), [tarea]);
  const claves = SEARCH_KEYS.filter((clave) => tarea.clavesBusqueda?.includes(clave.id));
  const [claveActiva, setClaveActiva] = useState("");
  const [termino, setTermino] = useState("");
  const [activo, setActivo] = useState(() => (tarea.tipo === "Unitaria" ? poblacion[0] ?? null : null));
  const [aviso, setAviso] = useState(null);
  const [escuchando, setEscuchando] = useState(false);
  const entrada = useRef(null);

  const ejecutados = tarea.ejecuciones ?? {};
  const atendidos = Object.keys(ejecutados).length;
  const porcentaje = poblacion.length ? Math.round((atendidos / poblacion.length) * 100) : 0;
  const resultados = termino.trim() ? buscarPorClaves(termino, claveActiva ? [claveActiva] : tarea.clavesBusqueda, { universo: poblacion }) : [];
  const pendientes = poblacion.filter((item) => !ejecutados[item.id]);
  const valoresPrecargados = useMemo(() => precargarValores(formulario, activo), [formulario, activo]);

  const seleccionar = (item) => {
    setTermino("");
    if (ejecutados[item.id]) {
      setAviso({ tipo: "info", texto: `${item.nombre} ya fue registrado en esta tarea.` });
      return;
    }
    setAviso(null);
    setActivo(item);
  };

  const buscarPorVoz = async () => {
    setEscuchando(true);
    setAviso(null);
    try {
      const texto = normalizarClaveDictada(await escuchar());
      if (!texto) return;
      const encontrados = buscarPorClaves(texto, claveActiva ? [claveActiva] : tarea.clavesBusqueda, { universo: poblacion });
      if (encontrados.length === 1) seleccionar(encontrados[0]);
      else setTermino(texto);
    } catch (error) {
      setAviso({ tipo: "error", texto: error.message });
    } finally {
      setEscuchando(false);
    }
  };

  const guardar = (values, status) => {
    try {
      const respuesta = createFieldEngineResponse({
        template: formulario,
        values,
        status,
        context: {
          farm: tarea.finca,
          lot: activo.ubicacionId,
          location: activo.ubicacion,
          process: tarea.procesoId,
          activityType: tarea.actividadId,
          primaryAsset: activo.id,
          responsible: usuario?.nombre,
        },
      });
      registrarEjecucion(tarea.id, activo.id, respuesta.id);
      registrarOperacion("captura", respuesta.id);
      setAviso({ tipo: "ok", texto: `${activo.nombre} registrado (${respuesta.context.recordCode}).` });
      setActivo(null);
      setTimeout(() => entrada.current?.focus(), 50);
    } catch (error) {
      setAviso({ tipo: "error", texto: error.message });
    }
  };

  const completa = atendidos >= poblacion.length && poblacion.length > 0;

  return (
    <div className="movil-ejecucion">
      <header className="movil-ejecucion__cabecera">
        <button type="button" onClick={onVolver} aria-label="Volver al buzón"><ArrowLeft size={20} /></button>
        <div>
          <strong>{tarea.nombre}</strong>
          <span>{tarea.formularioNombre} · {poblacion.length} activo(s)</span>
        </div>
      </header>

      <section className="movil-tarjeta">
        <div className="movil-cobertura">
          <span>Cobertura de la tarea</span>
          <strong>{atendidos} / {poblacion.length} <small>atendidos</small></strong>
          <b>{porcentaje}%</b>
        </div>
        <div className="plan-progreso"><span style={{ width: `${porcentaje}%` }} /></div>
      </section>

      {aviso && <p className={`movil-aviso movil-aviso--${aviso.tipo}`}>{aviso.tipo === "ok" && <CheckCircle2 size={16} />}{aviso.texto}</p>}

      {completa ? (
        <section className="movil-tarjeta movil-completa">
          <CheckCircle2 size={40} />
          <h3>Tarea completada</h3>
          <p>Se registraron todos los activos de la población.</p>
          <button type="button" className="plan-btn" onClick={onVolver}>Volver al buzón</button>
        </section>
      ) : !activo ? (
        <section className="movil-tarjeta movil-busqueda">
          <h3>1. Buscar activo por clave</h3>
          <div className="movil-claves">
            <button type="button" className={!claveActiva ? "activo" : ""} onClick={() => setClaveActiva("")}>Todas</button>
            {claves.map((clave) => (
              <button type="button" key={clave.id} className={claveActiva === clave.id ? "activo" : ""} onClick={() => setClaveActiva(clave.id)}>{clave.name}</button>
            ))}
          </div>
          <label className="movil-entrada">
            <input
              ref={entrada}
              autoFocus
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              onKeyDown={(e) => {
                // Los lectores RFID/código de barras escriben la clave y envían Enter.
                if (e.key === "Enter" && resultados.length) { e.preventDefault(); seleccionar(resultados[0]); }
              }}
              placeholder="Escanee o ingrese la clave"
              aria-label="Clave del activo"
            />
            {termino ? (
              <button type="button" onClick={() => setTermino("")} aria-label="Limpiar"><X size={18} /></button>
            ) : (
              <button type="button" onClick={() => entrada.current?.focus()} aria-label="Usar lector"><ScanLine size={18} /></button>
            )}
          </label>
          {vozDisponible() && (
            <button type="button" className={`movil-voz ${escuchando ? "activo" : ""}`} onClick={buscarPorVoz} disabled={escuchando}>
              <Mic size={18} /> {escuchando ? "Escuchando…" : "Hablar para buscar"}
            </button>
          )}
          {termino.trim() && (
            <ul className="movil-resultados">
              {resultados.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => seleccionar(item)}>
                    <strong>{item.nombre}</strong>
                    <span>{item.codigo} · {item.identificador}</span>
                    {ejecutados[item.id] && <small>Ya registrado</small>}
                  </button>
                </li>
              ))}
              {!resultados.length && <li className="plan-vacio">Ningún activo de esta tarea coincide con la clave.</li>}
            </ul>
          )}
          {!termino.trim() && pendientes.length > 0 && (
            <details className="movil-pendientes">
              <summary>Pendientes por registrar ({pendientes.length})</summary>
              <ul className="movil-resultados">
                {pendientes.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => seleccionar(item)}>
                      <strong>{item.nombre}</strong>
                      <span>{item.codigo} · {item.identificador}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      ) : (
        <>
          <section className="movil-tarjeta movil-activo">
            <div className="movil-activo__cabecera">
              <span className="movil-chip">{identificadoresDe(activo).find((i) => i.tipo === "RFID") ? "RFID" : activo.tipoIdentificador}</span>
              <div>
                <strong>{activo.codigo}</strong>
                <span>{activo.nombre}</span>
              </div>
              <span className="movil-chip movil-chip--ok">{activo.estado}</span>
              {tarea.tipo === "Masiva" && (
                <button type="button" onClick={() => setActivo(null)} aria-label="Cambiar activo"><X size={18} /></button>
              )}
            </div>
            <dl>
              {activo.fechaNacimiento && <div><dt>Edad</dt><dd>{calcularEdad(activo.fechaNacimiento)}</dd></div>}
              {activo.sexo && <div><dt>Sexo</dt><dd>{activo.sexo}</dd></div>}
              {activo.raza && <div><dt>Raza</dt><dd>{activo.raza}</dd></div>}
              <div><dt>Ubicación</dt><dd>{activo.ubicacion || "—"}</dd></div>
              {activo.peso !== undefined && activo.peso !== "" && <div><dt>Últ. peso</dt><dd>{activo.peso} kg</dd></div>}
            </dl>
          </section>

          <section className="movil-tarjeta movil-captura">
            <h3>2. Captura de información</h3>
            <DynamicFormRenderer
              key={activo.id}
              template={formulario}
              catalogs={catalogos}
              valoresIniciales={valoresPrecargados}
              submitLabel={tarea.tipo === "Masiva" ? "Guardar y siguiente" : "Guardar registro"}
              permitirBorrador={false}
              onSubmit={guardar}
            />
          </section>
        </>
      )}
    </div>
  );
}
