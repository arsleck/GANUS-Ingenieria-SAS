import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

export default function VoiceCapture({ value, onChange }) {
  const recognitionRef = useRef(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [value, onChange]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return undefined;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();
      if (transcript) {
        onChangeRef.current([valueRef.current, transcript].filter(Boolean).join(" ").trim());
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;

    return () => {
      try { recognition.stop(); } catch { /* noop */ }
    };
  }, []);

  const toggle = () => {
    if (!supported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    try {
      recognitionRef.current?.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="voice-capture">
      <button
        type="button"
        onClick={toggle}
        disabled={!supported}
        title={supported ? (listening ? "Detener captura por voz" : "Capturar por voz") : "Captura por voz no disponible en este navegador"}
      >
        {listening ? <MicOff size={17} /> : <Mic size={17} />}
        {listening ? "Detener voz" : "Capturar por voz"}
      </button>
      {listening && <span><Volume2 size={14} /> Escuchando...</span>}
    </div>
  );
}
