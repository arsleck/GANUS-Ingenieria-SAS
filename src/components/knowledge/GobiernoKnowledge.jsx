import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, FileClock, ShieldCheck, XCircle } from "lucide-react";
import { obtenerKnowledgeEngine } from "../../services/knowledgeEngineService";
import { obtenerGobiernoKnowledge, registrarConocimientoInferido, revisarConocimiento, publicarSnapshotKnowledge } from "../../services/knowledgeGovernanceService";
import "../../styles/knowledge/gobiernoKnowledge.css";

const buildPending = () => {
  const engine = obtenerKnowledgeEngine();
  return [
    ...(engine.hallazgos || []).map((item) => ({ id: item.id, titulo: item.titulo || "Hallazgo detectado", contenido: item.descripcion || item.mensaje || "Hallazgo generado por el motor.", clasificacion: "Hallazgo" })),
    ...(engine.riesgos || []).map((item) => ({ id: item.id, titulo: item.titulo || "Riesgo detectado", contenido: item.descripcion || item.mensaje || "Riesgo generado por el motor.", clasificacion: "Riesgo" })),
    ...(engine.oportunidades || []).map((item) => ({ id: item.id, titulo: item.titulo || "Oportunidad detectada", contenido: item.descripcion || item.mensaje || "Oportunidad generada por el motor.", clasificacion: "Oportunidad" })),
    ...(engine.recomendaciones || []).map((item) => ({ id: item.id, titulo: item.titulo || "Recomendación", contenido: item.descripcion || item.mensaje || "Recomendación generada por el motor.", clasificacion: "Recomendación" })),
  ];
};

export default function GobiernoKnowledge({ onVolver }) {
  const [state, setState] = useState(() => obtenerGobiernoKnowledge());
  const [pending, setPending] = useState(() => buildPending());

  const refresh = () => { setState(obtenerGobiernoKnowledge()); setPending(buildPending()); };
  useEffect(() => { window.addEventListener("knowledge-governance-updated", refresh); window.addEventListener("knowledge-engine-updated", refresh); return () => { window.removeEventListener("knowledge-governance-updated", refresh); window.removeEventListener("knowledge-engine-updated", refresh); }; }, []);

  const stageItem = (item) => {
    if (state.items.some((entry) => entry.titulo === item.titulo && entry.clasificacion === item.clasificacion)) return;
    registrarConocimientoInferido(item);
  };

  const publish = () => { publicarSnapshotKnowledge(`Snapshot oficial ${new Date().toLocaleDateString("es-CO")}`); };

  return (
    <section className="knowledge-gobierno">
      <header className="knowledge-gobierno__header"><button onClick={onVolver}><ArrowLeft size={19}/></button><div><h1>Gobierno del conocimiento</h1><p>Separe el conocimiento inferido por el motor del conocimiento oficial aprobado por la organización.</p></div><button className="knowledge-governance-publish" onClick={publish}><ShieldCheck size={17}/> Publicar snapshot</button></header>
      <div className="knowledge-gobierno__stats"><article><span>Pendientes</span><strong>{state.items.filter((item)=>item.estado === "Pendiente de revisión").length}</strong></article><article><span>Aprobados</span><strong>{state.items.filter((item)=>item.estado === "Aprobado").length}</strong></article><article><span>Versiones oficiales</span><strong>{state.versions.length}</strong></article></div>
      <div className="knowledge-gobierno__grid">
        <div className="knowledge-governance-panel"><div className="knowledge-governance-panel__title"><FileClock size={18}/><div><strong>Conocimiento inferido pendiente</strong><span>Hallazgos, riesgos, oportunidades y recomendaciones.</span></div></div><div className="knowledge-governance-list">{pending.slice(0,10).map((item)=><article key={`${item.clasificacion}-${item.id}`}><div><span>{item.clasificacion}</span><h3>{item.titulo}</h3><p>{item.contenido}</p></div><button onClick={()=>stageItem(item)}>Pasar a revisión</button></article>)}{!pending.length && <div className="empty">No hay nuevos elementos inferidos.</div>}</div></div>
        <div className="knowledge-governance-panel"><div className="knowledge-governance-panel__title"><ShieldCheck size={18}/><div><strong>Cola de gobierno</strong><span>El administrador funcional decide qué conocimiento se vuelve oficial.</span></div></div><div className="knowledge-governance-list">{state.items.map((item)=><article key={item.id}><div><span>{item.clasificacion} · {item.estado}</span><h3>{item.titulo}</h3><p>{item.contenido}</p></div>{item.estado === "Pendiente de revisión" ? <div className="knowledge-governance-actions"><button onClick={()=>revisarConocimiento(item.id,"aprobar")}><CheckCircle2 size={15}/> Aprobar</button><button className="danger" onClick={()=>revisarConocimiento(item.id,"rechazar")}><XCircle size={15}/> Rechazar</button></div> : <small>{item.revisadoPor || item.publicadoPor || "Sistema"}</small>}</article>)}{!state.items.length && <div className="empty">La cola de gobierno está vacía.</div>}</div></div>
      </div>
      <div className="knowledge-governance-panel knowledge-governance-versions"><div className="knowledge-governance-panel__title"><CheckCircle2 size={18}/><div><strong>Versiones oficiales</strong><span>Historial de publicaciones del conocimiento gobernado.</span></div></div><div>{state.versions.map((version)=><article key={version.id}><strong>v{version.version} · {version.titulo}</strong><span>{version.tipo} · {new Date(version.publicadoAt).toLocaleString("es-CO")}</span></article>)}</div></div>
    </section>
  );
}
