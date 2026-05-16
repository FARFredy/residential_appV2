import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { UserCircle, SignIn, SignOut } from "@phosphor-icons/react";

export default function Bitacora() {
  const [visitors, setVisitors] = useState([]);
  const [apts, setApts] = useState([]);
  const [form, setForm] = useState({ full_name: "", document_id: "", apartment_id: "", purpose: "Visita" });

  const load = useCallback(async () => {
    const [v, a] = await Promise.all([api.get("/visitors"), api.get("/apartments")]);
    setVisitors(v.data); setApts(a.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const aptNum = (id) => apts.find(a => a.id === id)?.number || "—";

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/visitors", form);
      toast.success("Visitante registrado");
      setForm({ full_name:"", document_id:"", apartment_id:"", purpose:"Visita" });
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const checkout = async (id) => {
    try { await api.patch(`/visitors/${id}/checkout`); toast.success("Salida registrada"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-8" data-testid="bitacora-page">
      <div>
        <div className="ph-label">Portería</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Bitácora de visitantes</h1>
      </div>

      <form onSubmit={submit} className="ph-card grid md:grid-cols-5 gap-3 items-end">
        <div className="md:col-span-2"><label className="ph-label">Nombre completo</label>
          <input className="ph-input" value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} required data-testid="visitor-name-input"/></div>
        <div><label className="ph-label">Documento</label>
          <input className="ph-input" value={form.document_id} onChange={e=>setForm({...form, document_id:e.target.value})} required data-testid="visitor-doc-input"/></div>
        <div><label className="ph-label">Apartamento</label>
          <select className="ph-input" value={form.apartment_id} onChange={e=>setForm({...form, apartment_id:e.target.value})} required data-testid="visitor-apt-select">
            <option value="">—</option>
            {apts.map(a => <option key={a.id} value={a.id}>{a.number}</option>)}
          </select>
        </div>
        <button className="ph-btn-primary" data-testid="register-visitor-btn">
          <SignIn size={16} weight="bold" className="inline mr-1"/> Check-in
        </button>
      </form>

      <div className="ph-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{borderColor:"var(--ph-border)", color:"var(--text-soft)"}}>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Visitante</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Doc.</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Apto.</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Entrada</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Salida</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visitors.map(v => (
              <tr key={v.id} className="border-b" style={{borderColor:"var(--ph-border)"}}>
                <td className="py-2.5 pr-3 font-medium flex items-center gap-2"><UserCircle size={18} weight="duotone" color="#2A4B3C"/> {v.full_name}</td>
                <td className="py-2.5 pr-3">{v.document_id}</td>
                <td className="py-2.5 pr-3">{aptNum(v.apartment_id)}</td>
                <td className="py-2.5 pr-3">{new Date(v.check_in).toLocaleString("es-CO")}</td>
                <td className="py-2.5 pr-3">{v.check_out ? new Date(v.check_out).toLocaleString("es-CO") : <span className="ph-badge" style={{background:"#EAF0EC", color:"#3B6952"}}>en curso</span>}</td>
                <td className="text-right">
                  {!v.check_out && (
                    <button onClick={() => checkout(v.id)} className="text-sm px-3 py-1.5 rounded-md hover:bg-[#F7F5F0] inline-flex items-center gap-1" data-testid={`checkout-${v.id}`}>
                      <SignOut size={16} weight="duotone"/> Salida
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {visitors.length===0 && <tr><td colSpan={6} className="py-6 text-center text-sm" style={{color:"var(--text-soft)"}}>Sin visitantes registrados.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
