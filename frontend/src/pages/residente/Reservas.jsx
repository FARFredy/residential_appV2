import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Calendar as CalIcon, ForkKnife, Barbell, Confetti } from "@phosphor-icons/react";

const AREAS = [
  { key: "salon_social", label: "Salón Social", icon: Confetti, color: "#C27357" },
  { key: "bbq", label: "Zona BBQ", icon: ForkKnife, color: "#9A6E1F" },
  { key: "gimnasio", label: "Gimnasio", icon: Barbell, color: "#2A4B3C" },
  { key: "piscina", label: "Piscina", icon: Confetti, color: "#2C5784" },
  { key: "teatrino", label: "Teatrino", icon: Confetti, color: "#7A3E8C" },
  { key: "coworking", label: "Coworking", icon: Barbell, color: "#3B6952" },
  { key: "cargador_ev", label: "Cargador VE", icon: Barbell, color: "#9A6E1F" },
];

const SLOTS = ["08:00-10:00", "10:00-12:00", "12:00-14:00", "14:00-16:00", "16:00-18:00", "18:00-20:00"];

export default function Reservas() {
  const [area, setArea] = useState("salon_social");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [all, setAll] = useState([]);
  const [mine, setMine] = useState([]);

  const load = useCallback(async () => {
    const [a, m] = await Promise.all([api.get("/reservations/all"), api.get("/reservations")]);
    setAll(a.data); setMine(m.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const taken = useMemo(() => {
    return new Set(all.filter(it => it.area === area && it.date === date).map(it => it.time_slot));
  }, [all, area, date]);

  const reserve = async (slot) => {
    if (taken.has(slot)) return;
    try { await api.post("/reservations", { area, date, time_slot: slot }); toast.success("¡Reserva confirmada!"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const cancel = async (id) => {
    try { await api.patch(`/reservations/${id}/cancel`); toast.success("Reserva cancelada"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const areaLabel = (k) => AREAS.find(a => a.key === k)?.label || k;

  return (
    <div className="space-y-8" data-testid="reservas-page">
      <div>
        <div className="ph-label">Zonas comunes</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Reservas</h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {AREAS.map(a => (
          <button
            key={a.key}
            onClick={() => setArea(a.key)}
            data-testid={`area-${a.key}`}
            className={`ph-card text-left transition-all ${area===a.key ? "ring-2" : ""}`}
            style={area===a.key ? { borderColor: a.color, boxShadow:`0 0 0 1px ${a.color}` } : {}}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-md" style={{background:"#F7F5F0"}}>
                <a.icon size={22} weight="duotone" color={a.color}/>
              </div>
              <div>
                <div className="font-semibold" style={{ fontFamily: "'Cabinet Grotesk'" }}>{a.label}</div>
                <div className="text-xs" style={{color:"var(--text-soft)"}}>Toca para seleccionar</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="ph-card space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="ph-label">Fecha</label>
            <input type="date" className="ph-input" value={date} onChange={e=>setDate(e.target.value)} data-testid="reserva-date-input" />
          </div>
          <div className="flex items-center gap-2 text-sm" style={{color:"var(--text-soft)"}}>
            <CalIcon size={18} weight="duotone"/> Selecciona un horario disponible
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SLOTS.map(s => {
            const isTaken = taken.has(s);
            return (
              <button
                key={s}
                disabled={isTaken}
                onClick={() => reserve(s)}
                data-testid={`slot-${s}`}
                className={`p-3 rounded-md border text-sm font-medium transition-colors ${isTaken ? "cursor-not-allowed" : "hover:text-white"}`}
                style={isTaken
                  ? { background:"#F7F5F0", color:"#A8B2AD", borderColor:"var(--ph-border)" }
                  : { background:"white", color:"var(--text)", borderColor:"var(--ph-border)" }}
                onMouseEnter={e => !isTaken && (e.currentTarget.style.background="#2A4B3C", e.currentTarget.style.color="#fff")}
                onMouseLeave={e => !isTaken && (e.currentTarget.style.background="white", e.currentTarget.style.color="var(--text)")}
              >
                {s} {isTaken && <span className="block text-xs font-normal">ocupado</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: "'Cabinet Grotesk'" }}>Mis reservas</h3>
        <div className="space-y-2">
          {mine.length===0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Aún no tienes reservas.</div>}
          {mine.map(r => (
            <div key={r.id} className="ph-card flex items-center justify-between" data-testid={`my-reserva-${r.id}`}>
              <div>
                <div className="font-medium">{areaLabel(r.area)}</div>
                <div className="text-xs" style={{color:"var(--text-soft)"}}>{r.date} · {r.time_slot}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="ph-badge" style={{
                  background: r.status==="confirmada"?"#E6EFE8":"#FDECEC",
                  color: r.status==="confirmada"?"#3B6952":"#B84B4B"
                }}>{r.status}</span>
                {r.status === "confirmada" && (
                  <button onClick={() => cancel(r.id)} className="text-sm hover:underline" style={{color:"#B84B4B"}}>Cancelar</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
