import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { UserPlus, Trash, CheckCircle } from "@phosphor-icons/react";

export default function MisVisitantes() {
  const [items, setItems] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ visitor_name: "", document_id: "", expected_date: new Date().toISOString().slice(0,10), notes: "" });

  const load = useCallback(async () => setItems((await api.get("/visitor-auths")).data), []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post("/visitor-auths", form); toast.success("Pre-autorizado"); setShow(false); setForm({ visitor_name:"", document_id:"", expected_date:new Date().toISOString().slice(0,10), notes:"" }); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (id) => { try { await api.delete(`/visitor-auths/${id}`); load(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="space-y-8" data-testid="mis-visitantes-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">Pre-autorización</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Mis visitantes</h1>
          <p className="text-sm mt-1" style={{color:"var(--text-soft)"}}>Autoriza visitantes con antelación. La portería los verá al llegar.</p>
        </div>
        <button onClick={() => setShow(true)} className="ph-btn-primary" data-testid="new-visitor-auth-btn"><UserPlus size={16} weight="bold" className="inline mr-1"/>Autorizar</button>
      </div>

      <div className="space-y-3">
        {items.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin autorizaciones.</div>}
        {items.map(v => (
          <div key={v.id} className="ph-card flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold">{v.visitor_name}</div>
              <div className="text-xs" style={{color:"var(--text-soft)"}}>Doc {v.document_id || "—"} · Esperado el {v.expected_date}</div>
              {v.notes && <div className="text-sm mt-1">{v.notes}</div>}
            </div>
            <div className="flex items-center gap-2">
              {v.used ? <span className="ph-badge" style={{background:"#E6EFE8", color:"#3B6952"}}><CheckCircle size={14} weight="duotone" className="inline mr-1"/>Usado</span>
                      : <span className="ph-badge" style={{background:"#FAF1E2", color:"#9A6E1F"}}>Pendiente</span>}
              <button onClick={() => remove(v.id)} className="p-2 hover:bg-[#F7F5F0] rounded"><Trash size={16} color="#B84B4B"/></button>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setShow(false)}>
          <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: "'Cabinet Grotesk'" }}>Autorizar visitante</h3>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="ph-label">Nombre completo</label><input className="ph-input" value={form.visitor_name} onChange={e=>setForm({...form, visitor_name:e.target.value})} required/></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="ph-label">Documento</label><input className="ph-input" value={form.document_id} onChange={e=>setForm({...form, document_id:e.target.value})}/></div>
                <div><label className="ph-label">Fecha esperada</label><input type="date" className="ph-input" value={form.expected_date} onChange={e=>setForm({...form, expected_date:e.target.value})} required/></div>
              </div>
              <div><label className="ph-label">Notas</label><textarea rows={3} className="ph-input" value={form.notes} onChange={e=>setForm({...form, notes:e.target.value})}/></div>
              <button className="ph-btn-primary w-full">Autorizar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
