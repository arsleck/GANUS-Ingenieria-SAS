import { useState } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { generarAlertaDeCampo } from "../../services/alertActionService";
import { obtenerActivos } from "../../services/activosService";

export default function CrearAlertaCampo() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ activoId: "", titulo: "", descripcion: "", prioridad: "Alta" });
  const activos = obtenerActivos();

  const submit = (event) => {
    event.preventDefault();
    if (!form.titulo || !form.descripcion) return;
    generarAlertaDeCampo({ ...form, fechaGeneracion: new Date().toISOString(), estado: "Pendiente", archivada: false });
    setOpen(false);
    setForm({ activoId: "", titulo: "", descripcion: "", prioridad: "Alta" });
    window.alert("La alerta fue enviada al supervisor.");
  };

  return (
    <section className="operativo-field-alert">
      <div><AlertTriangle size={20}/><div><strong>Novedad de campo</strong><span>Reportar una situación fuera de programación al supervisor.</span></div></div>
      <button onClick={() => setOpen(true)}><Send size={16}/> Crear alerta</button>
      {open && <div className="operativo-field-alert__modal" onMouseDown={() => setOpen(false)}><form onSubmit={submit} onMouseDown={(event)=>event.stopPropagation()}><header><strong>Crear alerta de campo</strong><button type="button" onClick={()=>setOpen(false)}>×</button></header><label>Activo<select value={form.activoId} onChange={(e)=>setForm({...form,activoId:e.target.value})}><option value="">Sin activo</option>{activos.map((activo)=><option key={activo.id} value={activo.id}>{activo.codigo} · {activo.nombre}</option>)}</select></label><label>Título<input required value={form.titulo} onChange={(e)=>setForm({...form,titulo:e.target.value})}/></label><label>Severidad<select value={form.prioridad} onChange={(e)=>setForm({...form,prioridad:e.target.value})}><option>Crítica</option><option>Alta</option><option>Media</option><option>Baja</option></select></label><label>Descripción<textarea required rows="5" value={form.descripcion} onChange={(e)=>setForm({...form,descripcion:e.target.value})}/></label><button type="submit">Enviar al supervisor</button></form></div>}
    </section>
  );
}
