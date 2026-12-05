import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, CameraOff, LoaderCircle, X } from "lucide-react";

import { camaraDisponible, crearLectorQR, leerQRDeImagen } from "../../services/qrService";

import "./EscanerQR.css";

/**
 * Lector de códigos QR con la cámara del dispositivo.
 * Se usa para identificar activos en campo, en los campos tipo QR
 * de los formularios y para vincular un celular con el servidor.
 * Llama a `onLeido(texto)` con el primer código que reconoce.
 */
export default function EscanerQR({ titulo = "Escanear código QR", ayuda, onLeido, onCerrar }) {
  const video = useRef(null);
  // La cámara se abre una sola vez aunque el padre vuelva a renderizar.
  const alLeer = useRef(onLeido);
  useEffect(() => { alLeer.current = onLeido; }, [onLeido]);
  const [estado, setEstado] = useState(() => (camaraDisponible() ? "iniciando" : "sin-camara"));
  const [error, setError] = useState("");
  const [leyendoFoto, setLeyendoFoto] = useState(false);
  const [avisoFoto, setAvisoFoto] = useState("");

  /** Plan B: foto con la cámara del teléfono, analizada aquí mismo. */
  const leerFoto = async (archivo) => {
    if (!archivo) return;
    setLeyendoFoto(true);
    setAvisoFoto("");
    try {
      const texto = await leerQRDeImagen(archivo);
      if (texto) alLeer.current(texto);
      else setAvisoFoto("No se encontró un código QR en la foto. Tómela más cerca y con buena luz.");
    } catch {
      setAvisoFoto("No fue posible leer la foto.");
    } finally {
      setLeyendoFoto(false);
    }
  };

  useEffect(() => {
    if (!camaraDisponible()) return undefined;
    let activo = true;
    let flujo = null;
    let cuadro = 0;

    (async () => {
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (!activo) return;
        video.current.srcObject = flujo;
        await video.current.play();
        const leer = await crearLectorQR();
        if (!activo) return;
        setEstado("leyendo");

        const revisar = async () => {
          if (!activo) return;
          const texto = await leer(video.current);
          if (texto && activo) {
            activo = false;
            navigator.vibrate?.(60);
            alLeer.current(texto);
            return;
          }
          cuadro = requestAnimationFrame(revisar);
        };
        cuadro = requestAnimationFrame(revisar);
      } catch (e) {
        if (!activo) return;
        setEstado("sin-camara");
        setError(e?.name === "NotAllowedError"
          ? "Se negó el permiso de la cámara. Actívelo en los ajustes del dispositivo o tome una foto del código."
          : `No fue posible abrir la cámara en vivo (${e?.name || "error"}). Tome una foto del código.`);
      }
    })();

    return () => {
      activo = false;
      cancelAnimationFrame(cuadro);
      flujo?.getTracks().forEach((pista) => pista.stop());
    };
  }, []);

  return createPortal(
    <div className="escaner-qr" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="escaner-qr__caja">
        <header>
          <strong>{titulo}</strong>
          <button type="button" onClick={onCerrar} aria-label="Cerrar lector"><X size={20} /></button>
        </header>

        {estado === "sin-camara" ? (
          <div className="escaner-qr__aviso">
            <CameraOff size={32} />
            <p>{error || "La cámara solo está disponible en la app o en una conexión segura (https)."}</p>
          </div>
        ) : (
          <div className="escaner-qr__visor">
            <video ref={video} playsInline muted />
            <span className="escaner-qr__marco" />
            {estado === "iniciando" && <span className="escaner-qr__cargando"><LoaderCircle size={22} className="girar" /> Abriendo cámara…</span>}
          </div>
        )}

        {ayuda && <p className="escaner-qr__ayuda">{ayuda}</p>}

        <label className={`escaner-qr__foto ${leyendoFoto ? "ocupado" : ""}`}>
          {leyendoFoto ? <LoaderCircle size={18} className="girar" /> : <Camera size={18} />}
          {leyendoFoto ? "Leyendo la foto…" : "Tomar foto del código"}
          <input type="file" accept="image/*" capture="environment" disabled={leyendoFoto} onChange={(e) => { leerFoto(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {avisoFoto && <p className="escaner-qr__error">{avisoFoto}</p>}
      </div>
    </div>,
    document.body,
  );
}
