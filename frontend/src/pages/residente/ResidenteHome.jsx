import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/store/authStore";
import { Megaphone, Package, CurrencyDollar } from "@phosphor-icons/react";

const fmt = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n || 0);

export default function ResidenteHome() {
  const user = useAuth(s => s.user);
  const [anns, setAnns] = useState([]);
  const [payments, setPayments] = useState([]);
  const [packs, setPacks] = useState([]);

  useEffect(() => {
    (async () => {
      const [a, p, k] = await Promise.all([
        api.get("/announcements"),
        api.get("/payments"),
        api.get("/packages"),
      ]);
      setAnns(a.data.slice(0, 4)); setPayments(p.data); setPacks(k.data);
    })();
  }, []);

  const pending = payments.filter(p => p.status !== "pagado");
  const owedTotal = pending.reduce((s, p) => s + p.amount, 0);
  const openPkgs = packs.filter(p => p.status === "recibido");

  const tone = (p) => p==="urgente" ? {bg:"#FDECEC", fg:"#B84B4B"} : p==="importante" ? {bg:"#FAF1E2", fg:"#9A6E1F"} : {bg:"#EAF0EC", fg:"#3B6952"};

  return (
    <div className="space-y-8" data-testid="residente-home">
      <div>
        <div className="ph-label">Mi portal</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Hola, {user?.name?.split(" ")[0]}</h1>
        <p className="text-sm mt-1" style={{color:"var(--text-soft)"}}>Esto es lo más reciente en el conjunto.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="ph-card">
          <div className="flex items-start justify-between">
            <div>
              <div className="ph-label">Saldo en cartera</div>
              <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'", color: owedTotal>0 ? "#C27357" : "#3B6952" }}>{fmt(owedTotal)}</div>
              <div className="text-xs mt-1" style={{color:"var(--text-soft)"}}>{pending.length} pago(s) pendiente(s)</div>
            </div>
            <CurrencyDollar size={26} weight="duotone" color="#2A4B3C"/>
          </div>
        </div>
        <div className="ph-card">
          <div className="flex items-start justify-between">
            <div>
              <div className="ph-label">Paquetes esperando</div>
              <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>{openPkgs.length}</div>
              <div className="text-xs mt-1" style={{color:"var(--text-soft)"}}>Recógelos en portería</div>
            </div>
            <Package size={26} weight="duotone" color="#C27357"/>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Megaphone size={20} weight="duotone" color="#2A4B3C"/>
          <h3 className="text-xl font-semibold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Anuncios</h3>
        </div>
        <div className="space-y-3">
          {anns.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin novedades por ahora.</div>}
          {anns.map(a => {
            const t = tone(a.priority);
            return (
              <div key={a.id} className="border-l-4 pl-4 py-2" style={{borderColor: t.fg}} data-testid={`res-ann-${a.id}`}>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="ph-badge" style={{background:t.bg, color:t.fg}}>{a.priority}</span>
                  <span className="text-xs" style={{color:"var(--text-soft)"}}>{new Date(a.created_at).toLocaleDateString("es-CO")}</span>
                </div>
                <div className="font-medium">{a.title}</div>
                <div className="text-sm" style={{color:"var(--text-soft)"}}>{a.body}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
