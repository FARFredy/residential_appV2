import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Gavel, Plus, Trash } from "@phosphor-icons/react";

export default function Consejo() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ title: "", date: new Date().toISOString().slice(0,10), attendeesText: "", agenda: "", minutes: "", decisions: "" });

  const load = useCallback(async () => setItems((await api.get("/council")).data), []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    const attendees = form.attendeesText.split(",").map(s => s.trim()).filter(Boolean);
    try { await api.post("/council", { title: form.title, date: form.date, attendees, agenda: form.agenda, minutes: form.minutes, decisions: form.decisions });
      toast.success("Reunión registrada"); setShow(false);
      setForm({ title:"", date:new Date().toISOString().slice(0,10), attendeesText:"", agenda:"", minutes:"", decisions:"" }); load();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (id) => { if (!confirm("¿Eliminar acta?")) return; try { await api.delete(`/council/${id}`); load(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="space-y-8" data-testid="consejo-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">Gobernanza</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Consejo Administrativo</h1>
          <p className="text-sm mt-1" style={{color:"var(--text-soft)"}}>Registra actas, agendas y decisiones de las reuniones del consejo.</p>
        </div>
        <button onClick={() => setShow(true)} className="ph-btn-primary"><Plus size={16} weight="bold" className="inline mr-1"/>Nueva reunión</button>
      </div>

      <div className="space-y-3">
        {items.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Aún sin actas registradas.</div>}
        {items.map(m => (
          <div key={m.id} className="ph-card">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Gavel size={18} weight="duotone" color="#2A4B3C"/>
                  <span className="ph-badge" style={{background:"#F7F5F0"}}>{m.date}</span>
                </div>
                <div className="font-semibold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>{m.title}</div>
                {m.attendees?.length>0 && <div className="text-xs mt-1" style={{color:"var(--text-soft)"}}>Asistentes: {m.attendees.join(", ")}</div>}
                {m.agenda && <div className="mt-2 text-sm"><b>Agenda:</b> {m.agenda}</div>}
                {m.minutes && <div className="mt-1 text-sm"><b>Acta:</b> {m.minutes}</div>}
                {m.decisions && <div className="mt-1 text-sm"><b>Decisiones:</b> {m.decisions}</div>}
              </div>
              <button onClick={() => remove(m.id)} className="p-2 hover:bg-[#F7F5F0] rounded shrink-0"><Trash size={16} color="#B84B4B"/></button>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setShow(false)}>
          <div className="bg-white rounded-lg w-full max-w-lg p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: "'Cabinet Grotesk'" }}>Nueva reunión</h3>
            <form onSubmit={submit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2"><label className="ph-label">Título</label><input className="ph-input" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} required/></div>
                <div><label className="ph-label">Fecha</label><input type="date" className="ph-input" value={form.date} onChange={e=>setForm({...form, date:e.target.value})} required/></div>
                <div><label className="ph-label">Asistentes (coma)</label><input className="ph-input" value={form.attendeesText} onChange={e=>setForm({...form, attendeesText:e.target.value})} placeholder="Ana, Luis, Pedro"/></div>
              </div>
              <div><label className="ph-label">Agenda</label><textarea rows={3} className="ph-input" value={form.agenda} onChange={e=>setForm({...form, agenda:e.target.value})}/></div>
              <div><label className="ph-label">Acta / minutos</label><textarea rows={4} className="ph-input" value={form.minutes} onChange={e=>setForm({...form, minutes:e.target.value})}/></div>
              <div><label className="ph-label">Decisiones</label><textarea rows={3} className="ph-input" value={form.decisions} onChange={e=>setForm({...form, decisions:e.target.value})}/></div>
              <button className="ph-btn-primary w-full">Guardar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
