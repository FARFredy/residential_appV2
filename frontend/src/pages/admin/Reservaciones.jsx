import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

const AREA_LABELS = {
  salon_social: "Salón Social", bbq: "BBQ", gimnasio: "Gimnasio",
  piscina: "Piscina", teatrino: "Teatrino", coworking: "Coworking", cargador_ev: "Cargador VE",
};

export default function Reservaciones() {
  const [items, setItems] = useState([]);
  const [apts, setApts] = useState([]);
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    const [r, a] = await Promise.all([api.get("/reservations/admin"), api.get("/apartments")]);
    setItems(r.data); setApts(a.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const aptNum = (id) => apts.find(a => a.id === id)?.number || "—";
  const filtered = filter === "all" ? items : items.filter(i => i.area === filter);

  return (
    <div className="space-y-8" data-testid="reservaciones-admin">
      <div>
        <div className="ph-label">Áreas comunes</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Reservaciones</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={()=>setFilter("all")} className={`ph-btn-ghost border text-sm ${filter==="all"?"text-white":""}`} style={filter==="all"?{background:"#2A4B3C", borderColor:"#2A4B3C"}:{borderColor:"var(--ph-border)"}}>Todas</button>
        {Object.entries(AREA_LABELS).map(([k,l]) => (
          <button key={k} onClick={()=>setFilter(k)} className={`ph-btn-ghost border text-sm ${filter===k?"text-white":""}`} style={filter===k?{background:"#2A4B3C", borderColor:"#2A4B3C"}:{borderColor:"var(--ph-border)"}}>{l}</button>
        ))}
      </div>

      <div className="ph-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b" style={{borderColor:"var(--ph-border)", color:"var(--text-soft)"}}>
            <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Fecha</th>
            <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Horario</th>
            <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Área</th>
            <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Apto.</th>
            <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Estado</th>
          </tr></thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-b" style={{borderColor:"var(--ph-border)"}}>
                <td className="py-2.5 pr-3">{r.date}</td>
                <td className="py-2.5 pr-3">{r.time_slot}</td>
                <td className="py-2.5 pr-3">{AREA_LABELS[r.area] || r.area}</td>
                <td className="py-2.5 pr-3">{aptNum(r.apartment_id)}</td>
                <td className="py-2.5 pr-3"><span className="ph-badge" style={{background:r.status==="confirmada"?"#E6EFE8":"#FDECEC", color:r.status==="confirmada"?"#3B6952":"#B84B4B"}}>{r.status}</span></td>
              </tr>
            ))}
            {filtered.length===0 && <tr><td colSpan={5} className="py-6 text-center text-sm" style={{color:"var(--text-soft)"}}>Sin reservaciones.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
