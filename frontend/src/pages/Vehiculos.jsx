import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/store/authStore";
import { toast } from "sonner";
import { Car, Motorcycle, Bicycle, Scooter, Trash, Plus } from "@phosphor-icons/react";

const TYPES = [
  { key: "automovil", label: "Automóvil", icon: Car },
  { key: "moto", label: "Moto", icon: Motorcycle },
  { key: "bici_electrica", label: "Bici eléctrica", icon: Bicycle },
  { key: "scooter", label: "Scooter / Patineta", icon: Scooter },
  { key: "bici_tradicional", label: "Bicicleta", icon: Bicycle },
];
const typeLabel = (k) => TYPES.find(t => t.key === k)?.label || k;
const TypeIcon = ({ k, ...p }) => {
  const T = TYPES.find(t => t.key === k)?.icon || Car;
  return <T {...p} />;
};

export default function Vehiculos({ adminMode = false }) {
  const user = useAuth(s => s.user);
  const [items, setItems] = useState([]);
  const [apts, setApts] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ apartment_id: "", type: "automovil", plate: "", brand: "", color: "", owner_name: "", parking_spot: "" });

  const load = useCallback(async () => {
    const calls = [api.get("/vehicles")];
    if (adminMode) calls.push(api.get("/apartments"));
    const [vRes, aRes] = await Promise.all(calls);
    setItems(vRes.data);
    if (aRes) setApts(aRes.data);
  }, [adminMode]);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const apt = adminMode ? form.apartment_id : user.apartment_id;
      await api.post("/vehicles", { ...form, apartment_id: apt });
      toast.success("Vehículo registrado");
      setShow(false);
      setForm({ apartment_id: "", type: "automovil", plate: "", brand: "", color: "", owner_name: "", parking_spot: "" });
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (id) => { if (!confirm("¿Eliminar vehículo?")) return; try { await api.delete(`/vehicles/${id}`); load(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="space-y-8" data-testid="vehiculos-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">{adminMode ? "Administración" : "Mi apartamento"}</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Vehículos</h1>
        </div>
        <button onClick={() => setShow(true)} className="ph-btn-primary" data-testid="new-vehicle-btn"><Plus size={16} weight="bold" className="inline mr-1"/>Registrar</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Aún no hay vehículos.</div>}
        {items.map(v => (
          <div key={v.id} className="ph-card">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <div className="ph-label">{typeLabel(v.type)}</div>
                <div className="text-xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>{v.plate || "Sin placa"}</div>
                <div className="text-sm" style={{color:"var(--text-soft)"}}>{[v.brand, v.color].filter(Boolean).join(" · ") || "—"}</div>
                {v.parking_spot && <div className="text-xs mt-1">Parqueadero: <b>{v.parking_spot}</b></div>}
                {adminMode && <div className="text-xs mt-1" style={{color:"var(--text-soft)"}}>Apto: {apts.find(a=>a.id===v.apartment_id)?.number || "—"}</div>}
              </div>
              <TypeIcon k={v.type} size={28} weight="duotone" color="#2A4B3C" />
            </div>
            <div className="mt-3 flex justify-end">
              <button onClick={() => remove(v.id)} className="p-2 hover:bg-[#F7F5F0] rounded"><Trash size={16} color="#B84B4B"/></button>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(26,36,33,0.5)"}} onClick={()=>setShow(false)}>
          <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{borderColor:"var(--ph-border)"}} onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4" style={{ fontFamily: "'Cabinet Grotesk'" }}>Nuevo vehículo</h3>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="ph-label">Tipo</label>
                <select className="ph-input" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}>
                  {TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                </select>
              </div>
              {adminMode && (
                <div><label className="ph-label">Apartamento</label>
                  <select className="ph-input" value={form.apartment_id} onChange={e=>setForm({...form, apartment_id:e.target.value})} required>
                    <option value="">—</option>
                    {apts.map(a => <option key={a.id} value={a.id}>{a.number}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><label className="ph-label">Placa</label><input className="ph-input" value={form.plate} onChange={e=>setForm({...form, plate:e.target.value.toUpperCase()})}/></div>
                <div><label className="ph-label">Parqueadero</label><input className="ph-input" value={form.parking_spot} onChange={e=>setForm({...form, parking_spot:e.target.value})}/></div>
                <div><label className="ph-label">Marca</label><input className="ph-input" value={form.brand} onChange={e=>setForm({...form, brand:e.target.value})}/></div>
                <div><label className="ph-label">Color</label><input className="ph-input" value={form.color} onChange={e=>setForm({...form, color:e.target.value})}/></div>
              </div>
              <button className="ph-btn-primary w-full">Guardar</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
