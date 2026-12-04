import { useState } from "react";
import {
  ArrowLeft, Beef, Building2, Camera, HeartPulse, Mic, MoreHorizontal, ShieldAlert, Siren, Square, Trash2, Video, Wheat,
} from "lucide-react";

import BuscadorClaveActivo from "../fieldengine/BuscadorClaveActivo";
import { crearAlerta } from "../../services/alertasService";
import { grabarAudio, prepararEvidencia } from "../../services/evidenciaService";
import { fechaLocal } from "../../services/planificacionService";
import { procesarAlertaNueva } from "../../services/reglasAlertaService";
import { registrarOperacion } from "../../services/sincronizacionService";
import { escuchar, vozDisponible } from "../../services/vozService";

const TIPOS = [
  { id: "SANIDAD", nombre: "Sanidad", icono: Beef },
  { id: "SEGURIDAD", nombre: "Seguridad", icono: ShieldAlert },
  { id: "INFRAESTRUCTURA", nombre: "Infraestructura", icono: Building2 },
  { id: "ALIMENTACION", nombre: "Alimentación", icono: Wheat },
  { id: "BIENESTAR", nombre: "Bienestar", icono: HeartPulse },
  { id: "EMERGENCIA", nombre: "Emergencia", icono: Siren },
  { id: "OTRO", nombre: "Otro", icono: MoreHorizontal },
];

/**
 * Levantar alerta (GO-04): reportar una situación extraordinaria
 * en tres pasos, con descripción por texto o voz y evidencia.
 * La alerta llega a Planificación para gestionarse como tarea.
 */
export default function NuevaAlerta({ usuario, finca, onVolver, onEnviada }) {
  const [tipo, setTipo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState("Alta");
  const [activo, setActivo] = useState(null);
  const [evidencias, setEvidencias] = useState([]);
  const [grabacion, setGrabacion] = useState(null);
  const [escuchando, setEscuchando] = useState(false);
  const [error, setError] = useState("");

  const agregarArchivo = async (archivo, clase) => {
    if (!archivo) return;
    setError("");
    try {
      const evidencia = await prepararEvidencia(archivo, clase);
      setEvidencias((actuales) => [...actuales, evidencia]);
    } catch (e) {
      setError(e.message);
    }
  };

  const alternarAudio = async () => {
    setError("");
    try {
      if (grabacion) {
        const archivo = await grabacion.detener();
        setGrabacion(null);
        await agregarArchivo(archivo, "audio");
      } else {
        setGrabacion(await grabarAudio());
      }
    } catch (e) {
      setGrabacion(null);
      setError(e.message);
    }
  };

  const dictar = async () => {
    setEscuchando(true);
    setError("");
    try {
      const texto = await escuchar();
      if (texto) setDescripcion((actual) => (actual ? `${actual} ${texto}` : texto));
    } catch (e) {
      setError(e.message);
    } finally {
      setEscuchando(false);
    }
  };

  const guardar = () => {
    if (!tipo) return setError("Seleccione el tipo de alerta.");
    if (!descripcion.trim()) return setError("Describa qué sucedió.");
    try {
      const nombreTipo = TIPOS.find((item) => item.id === tipo)?.nombre;
      const alerta = crearAlerta({
        activoId: activo?.id ?? null,
        tipoAlerta: tipo,
        prioridad,
        titulo: activo ? `${nombreTipo}: ${activo.nombre}` : `${nombreTipo} en ${finca || "campo"}`,
        descripcion: descripcion.trim(),
        fechaGeneracion: fechaLocal().slice(0, 10),
        origen: "Campo",
        finca,
        reportadaPor: usuario?.nombre ?? "",
        evidencias,
      });
      registrarOperacion("alerta", alerta.id);
      // Si una regla automática aplica, la alerta se vuelve tarea de inmediato.
      onEnviada(alerta, procesarAlertaNueva(alerta));
    } catch {
      setError("No fue posible guardar la alerta. Libere espacio quitando evidencias e intente de nuevo.");
    }
  };

  return (
    <div className="movil-alerta">
      <header className="movil-ejecucion__cabecera">
        <button type="button" onClick={onVolver} aria-label="Volver"><ArrowLeft size={20} /></button>
        <div><strong>Nueva alerta</strong><span>Situación extraordinaria en campo</span></div>
      </header>

      <section className="movil-tarjeta">
        <h3>1. Tipo de alerta</h3>
        <div className="movil-tipos">
          {TIPOS.map(({ id, nombre, icono: Icono }) => (
            <button type="button" key={id} className={tipo === id ? "activo" : ""} onClick={() => setTipo(id)}>
              <Icono size={24} /><span>{nombre}</span>
            </button>
          ))}
        </div>
        <label className="plan-campo">
          Prioridad
          <select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}>
            {["Crítica", "Alta", "Media", "Baja"].map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
      </section>

      <section className="movil-tarjeta">
        <h3>2. ¿Qué sucedió? *</h3>
        <textarea rows={4} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej. cerca caída en el Potrero Norte, animal lesionado…" />
        {vozDisponible() && (
          <button type="button" className={`movil-voz ${escuchando ? "activo" : ""}`} onClick={dictar} disabled={escuchando}>
            <Mic size={18} /> {escuchando ? "Escuchando…" : "Describir por voz"}
          </button>
        )}
        <span className="plan-ayuda">Activo relacionado (opcional)</span>
        <BuscadorClaveActivo claves={["rfid", "animalId", "ganusId", "assetName"]} activo={activo} onSeleccionar={setActivo} />
      </section>

      <section className="movil-tarjeta">
        <h3>3. Evidencia (opcional)</h3>
        <div className="movil-evidencia">
          <label>
            <Camera size={22} /><span>Foto</span>
            <input type="file" accept="image/*" capture="environment" onChange={(e) => { agregarArchivo(e.target.files?.[0], "foto"); e.target.value = ""; }} />
          </label>
          <label>
            <Video size={22} /><span>Video</span>
            <input type="file" accept="video/*" capture="environment" onChange={(e) => { agregarArchivo(e.target.files?.[0], "video"); e.target.value = ""; }} />
          </label>
          <button type="button" className={grabacion ? "activo" : ""} onClick={alternarAudio}>
            {grabacion ? <Square size={22} /> : <Mic size={22} />}<span>{grabacion ? "Detener" : "Audio"}</span>
          </button>
        </div>
        {evidencias.length > 0 && (
          <ul className="movil-evidencias">
            {evidencias.map((item) => (
              <li key={item.id}>
                {item.tipo === "foto" && <img src={item.dataUrl} alt="Evidencia" />}
                {item.tipo === "audio" && <audio controls src={item.dataUrl} />}
                {item.tipo === "video" && <span>{item.nombre}</span>}
                <button type="button" onClick={() => setEvidencias((actuales) => actuales.filter((e) => e.id !== item.id))} aria-label="Quitar evidencia"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && <p className="movil-aviso movil-aviso--error">{error}</p>}
      <button type="button" className="plan-btn plan-btn--grande movil-guardar" onClick={guardar}>Guardar alerta</button>
    </div>
  );
}
