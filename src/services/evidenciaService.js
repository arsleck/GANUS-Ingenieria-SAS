/**
 * ---------------------------------------------------------
 * Servicio: evidenciaService
 * Módulo: GANUS Operativo
 *
 * Prepara la evidencia de campo (foto, video, audio) para
 * guardarla en el dispositivo. Las fotos se reducen para que
 * la operación sin conexión no agote el almacenamiento.
 * ---------------------------------------------------------
 */

const LIMITE_BYTES = 2 * 1024 * 1024;
const LADO_MAXIMO = 1280;

const leerComoDataUrl = (blob) => new Promise((resolve, reject) => {
  const lector = new FileReader();
  lector.onload = () => resolve(lector.result);
  lector.onerror = () => reject(new Error("No fue posible leer el archivo."));
  lector.readAsDataURL(blob);
});

async function reducirImagen(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("La imagen no es válida."));
      img.src = url;
    });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return lienzo.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Convierte un archivo o grabación en evidencia lista para guardar. */
export async function prepararEvidencia(archivo, tipo) {
  const dataUrl = tipo === "foto" ? await reducirImagen(archivo) : await leerComoDataUrl(archivo);
  if (dataUrl.length * 0.75 > LIMITE_BYTES) {
    throw new Error("La evidencia supera 2 MB. Grabe un clip más corto.");
  }
  return {
    id: crypto.randomUUID(),
    tipo,
    nombre: archivo.name || `${tipo}-${Date.now()}`,
    dataUrl,
    fecha: new Date().toISOString(),
  };
}

/**
 * Graba audio desde el micrófono. Devuelve un control con
 * `detener()`, que resuelve con el archivo grabado.
 */
export async function grabarAudio() {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw new Error("Este dispositivo no permite grabar audio desde la app.");
  }
  const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
  const grabador = new MediaRecorder(flujo);
  const partes = [];
  grabador.ondataavailable = (evento) => evento.data.size && partes.push(evento.data);
  grabador.start();
  return {
    detener: () => new Promise((resolve) => {
      grabador.onstop = () => {
        flujo.getTracks().forEach((pista) => pista.stop());
        const blob = new Blob(partes, { type: grabador.mimeType || "audio/webm" });
        resolve(new File([blob], `audio-${Date.now()}.webm`, { type: blob.type }));
      };
      grabador.stop();
    }),
  };
}
