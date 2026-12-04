import { useEffect, useState } from "react";
import { CheckCircle2, CircleAlert, Cloud, CloudOff, LoaderCircle, RefreshCw } from "lucide-react";

import {
  EVENTO_SINCRONIZACION,
  estadoSincronizacion,
  guardarServidor,
  obtenerServidor,
  probarServidor,
  sincronizar,
} from "../../services/sincronizacionService";

import "./ServidorSincronizacion.css";

const NOMBRES = {
  activos: "Activos", formularios: "Formularios", tareas: "Tareas", capturas: "Capturas", alertas: "Alertas",
  usuarios: "Usuarios", grupos: "Grupos", fincas: "Fincas", roles: "Roles", procesos: "Procesos",
  tiposActividad: "Actividades", ciclosVida: "Ciclos de vida", perfilesNegocio: "Perfiles", reglasAlerta: "Reglas", indicadores: "Indicadores",
};

const hace = (fecha) => {
  if (!fecha) return "Nunca";
  const minutos = Math.round((Date.now() - new Date(fecha).getTime()) / 60000);
  if (minutos < 1) return "Hace un momento";
  if (minutos < 60) return `Hace ${minutos} min`;
  return new Date(fecha).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
};

/**
 * Conexión con el servidor de GANUS (Neon). Sin servidor la
 * plataforma trabaja en local; con servidor, los dispositivos
 * comparten tareas, capturas, alertas, activos y formularios.
 */
export default function ServidorSincronizacion() {
  const [formulario, setFormulario] = useState(() => obtenerServidor());
  const [estado, setEstado] = useState(() => estadoSincronizacion());
  const [prueba, setPrueba] = useState(null);
  const [ocupado, setOcupado] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const actualizar = () => setEstado(estadoSincronizacion());
    window.addEventListener(EVENTO_SINCRONIZACION, actualizar);
    return () => window.removeEventListener(EVENTO_SINCRONIZACION, actualizar);
  }, []);

  const cambiar = (campo) => (e) => {
    setPrueba(null);
    setMensaje("");
    setFormulario((actual) => ({ ...actual, [campo]: e.target.value }));
  };

  const probar = async () => {
    setOcupado("probar");
    setMensaje("");
    try {
      setPrueba({ ok: true, ...(await probarServidor({ url: formulario.url.replace(/\/+$/, ""), clave: formulario.clave })) });
    } catch (error) {
      setPrueba({ ok: false, error: error.message });
    } finally {
      setOcupado("");
    }
  };

  const guardarYSincronizar = async () => {
    setOcupado("sincronizar");
    setMensaje("");
    try {
      guardarServidor(formulario);
      setFormulario(obtenerServidor());
      if (!obtenerServidor().url) {
        setMensaje("Servidor desconectado: GANUS trabajará solo con los datos de este dispositivo.");
        return;
      }
      const resultado = await sincronizar();
      setMensaje(resultado
        ? `Sincronizado: ${resultado.enviados} registro(s) enviados y ${resultado.recibidos} recibidos.`
        : "");
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setOcupado("");
      setEstado(estadoSincronizacion());
    }
  };

  const conectado = estado.servidor && !estado.error;

  return (
    <article className="configuracion-panel servidor-sync">
      <header className="configuracion-panel__header">
        <div className="configuracion-panel__titulo">
          <span>{estado.servidor ? <Cloud size={22} /> : <CloudOff size={22} />}</span>
          <div>
            <h2>Servidor y sincronización</h2>
            <p>Comparta usuarios, fincas, tareas, capturas y alertas entre el computador y los celulares de campo.</p>
          </div>
        </div>
      </header>

      <div className="configuracion-panel__body servidor-sync__cuerpo">
        <div className={`servidor-sync__estado ${conectado ? "ok" : estado.servidor ? "error" : ""}`}>
          {conectado ? <CheckCircle2 size={18} /> : estado.servidor ? <CircleAlert size={18} /> : <CloudOff size={18} />}
          <div>
            <strong>{!estado.servidor ? "Solo en este dispositivo" : conectado ? "Conectado al servidor" : "No se pudo sincronizar"}</strong>
            <span>
              {!estado.servidor
                ? "Configure la dirección del servidor para compartir los datos."
                : estado.error || `Última sincronización: ${hace(estado.ultima)}`}
            </span>
          </div>
        </div>

        <label className="servidor-sync__campo">
          Dirección del servidor
          <input value={formulario.url} onChange={cambiar("url")} placeholder="Ej.: http://192.168.1.7:3001" inputMode="url" autoComplete="off" />
          <small>La URL donde está publicada la API de GANUS. Déjela vacía para trabajar sin servidor.</small>
        </label>
        <label className="servidor-sync__campo">
          Clave del dispositivo
          <input type="password" value={formulario.clave} onChange={cambiar("clave")} placeholder="Opcional" autoComplete="off" />
          <small>La misma configurada en el servidor (GANUS_API_KEY), si se definió.</small>
        </label>

        {prueba && (
          <div className={`servidor-sync__prueba ${prueba.ok ? "ok" : "error"}`}>
            {prueba.ok ? (
              <>
                <strong><CheckCircle2 size={16} /> Conexión correcta · base de datos {prueba.baseDeDatos}</strong>
                <ul>
                  {Object.entries(prueba.conteos ?? {}).map(([clave, total]) => (
                    <li key={clave}><span>{NOMBRES[clave] ?? clave}</span><b>{total}</b></li>
                  ))}
                </ul>
                <small>{prueba.dispositivos?.length ?? 0} dispositivo(s) registrados en el servidor.</small>
              </>
            ) : (
              <strong><CircleAlert size={16} /> {prueba.error}</strong>
            )}
          </div>
        )}

        {mensaje && <p className="servidor-sync__mensaje">{mensaje}</p>}

        <div className="servidor-sync__acciones">
          <button type="button" className="servidor-sync__boton secundario" onClick={probar} disabled={!formulario.url || Boolean(ocupado)}>
            {ocupado === "probar" ? <LoaderCircle size={16} className="girar" /> : <Cloud size={16} />} Probar conexión
          </button>
          <button type="button" className="servidor-sync__boton" onClick={guardarYSincronizar} disabled={Boolean(ocupado)}>
            {ocupado === "sincronizar" ? <LoaderCircle size={16} className="girar" /> : <RefreshCw size={16} />} Guardar y sincronizar
          </button>
        </div>
        <small className="servidor-sync__dispositivo">Dispositivo {estado.dispositivoId.slice(0, 8)} · {estado.pendientes} operación(es) pendientes</small>
      </div>
    </article>
  );
}
