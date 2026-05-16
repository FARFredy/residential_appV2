import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Package, CheckCircle } from "@phosphor-icons/react";

export default function Paqueteria() {
  const [packs, setPacks] = useState([]);
  const [apts, setApts] = useState([]);
  const [form, setForm] = useState({ apartment_id: "", description: "", courier: "Servientrega" });

  const load = useCallback(async () => {
    const [p, a] = await Promise.all([api.get("/packages"), api.get("/apartments")]);
    setPacks(p.data); setApts(a.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const aptNum = (id) => apts.find(a => a.id === id)?.number || "—";

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post("/packages", form); toast.success("Paquete registrado"); setForm({apartment_id:"", description:"", courier:"Servientrega"}); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const deliver = async (id) => {
    try { await api.patch(`/packages/${id}/deliver`); toast.success("Entregado"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-8" data-testid="paqueteria-page">
      <div>
        <div className="ph-label">Portería</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Paquetería</h1>
      </div>

      <form onSubmit={submit} className="ph-card grid md:grid-cols-4 gap-3 items-end">
        <div><label className="ph-label">Apartamento</label>
          <select className="ph-input" value={form.apartment_id} onChange={e=>setForm({...form, apartment_id:e.target.value})} required data-testid="pkg-apt-select">
            <option value="">—</option>
            {apts.map(a => <option key={a.id} value={a.id}>{a.number}</option>)}
          </select>
        </div>
        <div className="md:col-span-2"><label className="ph-label">Descripción</label>
          <input className="ph-input" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} required data-testid="pkg-desc-input"/></div>
        <div className="grid grid-cols-2 gap-2 items-end">
          <div><label className="ph-label">Transportadora</label>
            <input className="ph-input" value={form.courier} onChange={e=>setForm({...form, courier:e.target.value})}/></div>
          <button className="ph-btn-primary" data-testid="register-pkg-btn"><Package size={16} weight="bold" className="inline mr-1"/>Registrar</button>
        </div>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {packs.map(p => (
          <div key={p.id} className="ph-card" data-testid={`pkg-${p.id}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="ph-label">Apto. {aptNum(p.apartment_id)}</div>
                <div className="text-lg font-semibold mt-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>{p.description}</div>
                <div className="text-xs mt-1" style={{color:"var(--text-soft)"}}>{p.courier} · {new Date(p.received_at).toLocaleDateString("es-CO")}</div>
              </div>
              <Package size={26} weight="duotone" color="#C27357"/>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="ph-badge" style={{background: p.status==="entregado"?"#E6EFE8":"#FAF1E2", color: p.status==="entregado"?"#3B6952":"#9A6E1F"}}>{p.status}</span>
              {p.status === "recibido" && (
                <button onClick={() => deliver(p.id)} className="text-sm inline-flex items-center gap-1 hover:bg-[#F7F5F0] px-2 py-1 rounded" data-testid={`deliver-${p.id}`}>
                  <CheckCircle size={16} weight="duotone" color="#3B6952"/> Entregar
                </button>
              )}
            </div>
          </div>
        ))}
        {packs.length===0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin paquetes registrados.</div>}
      </div>
    </div>
  );
}
