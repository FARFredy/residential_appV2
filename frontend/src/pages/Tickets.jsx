import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/store/authStore";
import { toast } from "sonner";
import { Plus, ChatCircleDots } from "@phosphor-icons/react";

const CATEGORIES = [
  { key: "mantenimiento", label: "Mantenimiento" },
  { key: "queja", label: "Queja" },
  { key: "sugerencia", label: "Sugerencia" },
  { key: "peticion", label: "Petición" },
];

const STATUS_TONE = {
  abierto: { bg: "#FAF1E2", fg: "#9A6E1F", label: "Abierto" },
  en_proceso: { bg: "#E1EBF5", fg: "#2C5784", label: "En proceso" },
  resuelto: { bg: "#E6EFE8", fg: "#3B6952", label: "Resuelto" },
};

export default function Tickets({ adminMode = false }) {
  const user = useAuth(s => s.user);
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ category: "mantenimiento", title: "", description: "" });
  const [editing, setEditing] = useState(null);
  const [resp, setResp] = useState({ status: "en_proceso", response: "" });

  const load = useCallback(async () => setItems((await api.get("/tickets")).data), []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post("/tickets", form); toast.success("Solicitud enviada"); setShow(false); setForm({ category:"mantenimiento", title:"", description:"" }); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  const respond = async (e) => {
    e.preventDefault();
    try { await api.patch(`/tickets/${editing.id}`, resp); toast.success("Actualizado"); setEditing(null); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="space-y-8" data-testid="tickets-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">PQRS</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>{adminMode ? "Solicitudes recibidas" : "Mis solicitudes"}</h1>
        </div>
        {!adminMode && <button onClick={() => setShow(true)} className="ph-btn-primary" data-testid="new-ticket-btn"><Plus size={16} weight="bold" className="inline mr-1"/>Nueva</button>}
      </div>

      <div className="space-y-3">
        {items.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin solicitudes.</div>}
        {items.map(t => {
          const tone = STATUS_TONE[t.status];
          return (
            <div key={t.id} className="ph-card" data-testid={`ticket-${t.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="ph-badge" style={{background:tone.bg, color:tone.fg}}>{tone.label}</span>
                    <span className="ph-badge" style={{background:"#F7F5F0"}}>{CATEGORIES.find(c=>c.key===t.category)?.label || t.category}</span>
                    <span className="text-xs" style={{color:"var(--text-soft)"}}>{new Date(t.created_at).toLocaleDateString("es-CO")}</span>
                  </div>
                  <div className="font-semibold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>{t.title}</div>
                  <div className="text-sm mt-1">{t.description}</div>
                  {t.response && (
                    <div className="mt-3 p-3 rounded-md border-l-4" style={{background:"#F7F5F0", borderColor:"#2A4B3C"}}>
                      <div className="text-xs uppercase tracking-wider mb-1" style={{color:"var(--text-soft)"}}>Respuesta administración</div>
                      <div className="text-sm">{t.response}</div>
                    </div>
                  )}
                </div>
                {adminMode && (
                  <button onClick={() => { setEditing(t); setResp({ status: t.status, response: t.response || "" }); }} className="ph-btn-ghost border text-sm shrink-0" style={{borderColor:"var(--ph-border)"}}>
                    <ChatCircleDots size={16} weight="duotone" className="inline mr-1"/>Gestionar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setShow(false)}>
          <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: "'Cabinet Grotesk'" }}>Nueva solicitud</h3>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="ph-label">Categoría</label>
                <select className="ph-input" value={form.category} onChange={e=>setForm({...form, category:e.target.value})}>
                  {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
              <div><label className="ph-label">Título</label><input className="ph-input" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} required/></div>
              <div><label className="ph-label">Descripción</label><textarea rows={4} className="ph-input" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} required/></div>
              <button className="ph-btn-primary w-full">Enviar</button>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setEditing(null)}>
          <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>Gestionar</h3>
            <p className="text-sm mb-4" style={{color:"var(--text-soft)"}}>{editing.title}</p>
            <form onSubmit={respond} className="space-y-3">
              <div><label className="ph-label">Estado</label>
                <select className="ph-input" value={resp.status} onChange={e=>setResp({...resp, status:e.target.value})}>
                  <option value="abierto">Abierto</option>
                  <option value="en_proceso">En proceso</option>
                  <option value="resuelto">Resuelto</option>
                </select>
              </div>
              <div><label className="ph-label">Respuesta</label><textarea rows={4} className="ph-input" value={resp.response} onChange={e=>setResp({...resp, response:e.target.value})}/></div>
              <button className="ph-btn-primary w-full">Guardar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
