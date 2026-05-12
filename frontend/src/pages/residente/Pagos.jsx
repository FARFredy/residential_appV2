import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CurrencyDollar } from "@phosphor-icons/react";

const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n || 0);

export default function PagosResidente() {
  const [payments, setPayments] = useState([]);
  useEffect(() => { (async () => setPayments((await api.get("/payments")).data))(); }, []);

  const totalPaid = payments.filter(p=>p.status==="pagado").reduce((s,p)=>s+p.amount,0);
  const totalPending = payments.filter(p=>p.status!=="pagado").reduce((s,p)=>s+p.amount,0);

  return (
    <div className="space-y-8" data-testid="pagos-residente">
      <div>
        <div className="ph-label">Mi cartera</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Historial de pagos</h1>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="ph-card">
          <div className="ph-label">Pagado</div>
          <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'", color:"#3B6952" }}>{fmt(totalPaid)}</div>
        </div>
        <div className="ph-card">
          <div className="ph-label">Pendiente</div>
          <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'", color:"#C27357" }}>{fmt(totalPending)}</div>
        </div>
      </div>

      <div className="space-y-2">
        {payments.length===0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin registros.</div>}
        {payments.map(p => (
          <div key={p.id} className="ph-card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md" style={{background:"#F7F5F0"}}>
                <CurrencyDollar size={20} weight="duotone" color="#2A4B3C"/>
              </div>
              <div>
                <div className="font-medium">{p.concept}</div>
                <div className="text-xs" style={{color:"var(--text-soft)"}}>Periodo {p.period}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{fmt(p.amount)}</div>
              <span className="ph-badge" style={{
                background: p.status==="pagado"?"#E6EFE8":p.status==="vencido"?"#FDECEC":"#FAF1E2",
                color: p.status==="pagado"?"#3B6952":p.status==="vencido"?"#B84B4B":"#9A6E1F"
              }}>{p.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
