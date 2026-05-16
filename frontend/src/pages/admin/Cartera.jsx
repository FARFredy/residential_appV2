import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Plus, CheckCircle } from "@phosphor-icons/react";

const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n || 0);

export default function Cartera() {
  const [payments, setPayments] = useState([]);
  const [apts, setApts] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ apartment_id: "", amount: 250000, concept: "Administración", period: "2026-02", status: "pendiente" });

  const load = useCallback(async () => {
    const [p, a] = await Promise.all([api.get("/payments"), api.get("/apartments")]);
    setPayments(p.data); setApts(a.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const aptNum = (id) => apts.find(a => a.id === id)?.number || "—";

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/payments", form);
      toast.success("Registro creado");
      setShowNew(false);
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const markPaid = async (id) => {
    try { await api.patch(`/payments/${id}/mark-paid`); toast.success("Pago registrado"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const totalPending = payments.filter(p => p.status !== "pagado").reduce((s, p) => s + p.amount, 0);
  const totalPaid = payments.filter(p => p.status === "pagado").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-8" data-testid="cartera-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">Cartera</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Pagos & cobros</h1>
        </div>
        <button onClick={() => setShowNew(true)} data-testid="new-payment-btn" className="ph-btn-primary">
          <Plus size={16} weight="bold" className="inline mr-1" /> Registrar
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="ph-card">
          <div className="ph-label">Recaudado</div>
          <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'", color: "#3B6952" }}>{fmt(totalPaid)}</div>
        </div>
        <div className="ph-card">
          <div className="ph-label">Por cobrar</div>
          <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'", color: "#C27357" }}>{fmt(totalPending)}</div>
        </div>
      </div>

      <div className="ph-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: "var(--ph-border)", color: "var(--text-soft)" }}>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Apto.</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Concepto</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Periodo</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Monto</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b" style={{ borderColor: "var(--ph-border)" }} data-testid={`payment-row-${p.id}`}>
                <td className="py-2.5 pr-3 font-medium">{aptNum(p.apartment_id)}</td>
                <td className="py-2.5 pr-3">{p.concept}</td>
                <td className="py-2.5 pr-3">{p.period}</td>
                <td className="py-2.5 pr-3">{fmt(p.amount)}</td>
                <td className="py-2.5 pr-3">
                  <span className="ph-badge" style={{
                    background: p.status==="pagado"?"#E6EFE8":p.status==="vencido"?"#FDECEC":"#FAF1E2",
                    color: p.status==="pagado"?"#3B6952":p.status==="vencido"?"#B84B4B":"#9A6E1F"
                  }}>{p.status}</span>
                </td>
                <td className="text-right">
                  {p.status !== "pagado" && (
                    <button onClick={() => markPaid(p.id)} className="text-sm px-3 py-1.5 rounded-md hover:bg-[#F7F5F0] inline-flex items-center gap-1" data-testid={`mark-paid-${p.id}`}>
                      <CheckCircle size={16} weight="duotone" color="#3B6952"/> Marcar pagado
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {payments.length===0 && <tr><td colSpan={6} className="py-6 text-center text-sm" style={{color:"var(--text-soft)"}}>Sin registros aún.</td></tr>}
          </tbody>
        </table>
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setShowNew(false)}>
          <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: "'Cabinet Grotesk'" }}>Nuevo cobro</h3>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="ph-label">Apartamento</label>
                <select className="ph-input" value={form.apartment_id} onChange={e=>setForm({...form, apartment_id:e.target.value})} required data-testid="payment-apt-select">
                  <option value="">— selecciona —</option>
                  {apts.map(a => <option key={a.id} value={a.id}>{a.number} ({a.tower})</option>)}
                </select>
              </div>
              <div><label className="ph-label">Concepto</label><input className="ph-input" value={form.concept} onChange={e=>setForm({...form, concept:e.target.value})}/></div>
              <div><label className="ph-label">Periodo (YYYY-MM)</label><input className="ph-input" value={form.period} onChange={e=>setForm({...form, period:e.target.value})}/></div>
              <div><label className="ph-label">Monto</label><input type="number" className="ph-input" value={form.amount} onChange={e=>setForm({...form, amount:parseFloat(e.target.value)})}/></div>
              <div><label className="ph-label">Estado</label>
                <select className="ph-input" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
                  <option value="pendiente">Pendiente</option>
                  <option value="pagado">Pagado</option>
                  <option value="vencido">Vencido</option>
                </select>
              </div>
              <button className="ph-btn-primary w-full" data-testid="save-payment-btn">Guardar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
