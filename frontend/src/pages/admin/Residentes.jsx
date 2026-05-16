import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Plus, Trash, UserPlus } from "@phosphor-icons/react";

export default function Residentes() {
  const [apts, setApts] = useState([]);
  const [users, setUsers] = useState([]);
  const [showApt, setShowApt] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [apt, setApt] = useState({ number: "", tower: "Torre A", owner_name: "", monthly_fee: 250000 });
  const [user, setUser] = useState({ email: "", password: "", name: "", role: "residente", apartment_id: "" });

  const load = useCallback(async () => {
    const [a, u] = await Promise.all([api.get("/apartments"), api.get("/users")]);
    setApts(a.data); setUsers(u.data);
  }, []);
  useEffect(() => { load(); }, [load]);

  const createApt = async (e) => {
    e.preventDefault();
    try {
      await api.post("/apartments", apt);
      toast.success("Apartamento creado");
      setShowApt(false);
      setApt({ number: "", tower: "Torre A", owner_name: "", monthly_fee: 250000 });
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", { ...user, apartment_id: user.apartment_id || null });
      toast.success("Usuario creado");
      setShowUser(false);
      setUser({ email: "", password: "", name: "", role: "residente", apartment_id: "" });
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const delApt = async (id) => {
    if (!confirm("¿Eliminar apartamento?")) return;
    try { await api.delete(`/apartments/${id}`); toast.success("Eliminado"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const delUser = async (id) => {
    if (!confirm("¿Eliminar usuario?")) return;
    try { await api.delete(`/users/${id}`); toast.success("Eliminado"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-8" data-testid="residentes-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="ph-label">Residentes & Unidades</div>
          <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Gestión de residentes</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowApt(true)} data-testid="new-apt-btn" className="ph-btn-ghost border" style={{borderColor:"var(--ph-border)"}}>
            <Plus size={16} weight="bold" className="inline mr-1" /> Apartamento
          </button>
          <button onClick={() => setShowUser(true)} data-testid="new-user-btn" className="ph-btn-primary">
            <UserPlus size={16} weight="bold" className="inline mr-1" /> Usuario
          </button>
        </div>
      </div>

      <div className="ph-card overflow-x-auto">
        <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: "'Cabinet Grotesk'" }}>Apartamentos</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: "var(--ph-border)", color: "var(--text-soft)" }}>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Nº</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Torre</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Propietario</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Cuota</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {apts.map(a => (
              <tr key={a.id} className="border-b" style={{ borderColor: "var(--ph-border)" }} data-testid={`apt-row-${a.number}`}>
                <td className="py-2.5 pr-3 font-medium">{a.number}</td>
                <td className="py-2.5 pr-3">{a.tower}</td>
                <td className="py-2.5 pr-3">{a.owner_name}</td>
                <td className="py-2.5 pr-3">${a.monthly_fee.toLocaleString("es-CO")}</td>
                <td className="py-2.5 pr-3">
                  <span className="ph-badge" style={{background: a.status==="ocupado"?"#E6EFE8":"#FDECEC", color: a.status==="ocupado"?"#3B6952":"#B84B4B"}}>
                    {a.status}
                  </span>
                </td>
                <td className="text-right">
                  <button onClick={() => delApt(a.id)} className="p-2 hover:bg-[#F7F5F0] rounded" data-testid={`del-apt-${a.number}`}>
                    <Trash size={16} color="#B84B4B" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ph-card overflow-x-auto">
        <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: "'Cabinet Grotesk'" }}>Usuarios</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: "var(--ph-border)", color: "var(--text-soft)" }}>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Nombre</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Email</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Rol</th>
              <th className="py-2 pr-3 font-medium uppercase text-xs tracking-wider">Apto.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => {
              const apt = apts.find(a => a.id === u.apartment_id);
              return (
                <tr key={u.id} className="border-b" style={{ borderColor: "var(--ph-border)" }}>
                  <td className="py-2.5 pr-3 font-medium">{u.name}</td>
                  <td className="py-2.5 pr-3">{u.email}</td>
                  <td className="py-2.5 pr-3"><span className="ph-badge" style={{background:"#F7F5F0"}}>{u.role}</span></td>
                  <td className="py-2.5 pr-3">{apt ? apt.number : "—"}</td>
                  <td className="text-right">
                    <button onClick={() => delUser(u.id)} className="p-2 hover:bg-[#F7F5F0] rounded">
                      <Trash size={16} color="#B84B4B" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showApt && (
        <Modal title="Nuevo apartamento" onClose={() => setShowApt(false)}>
          <form onSubmit={createApt} className="space-y-3">
            <div><label className="ph-label">Número</label><input className="ph-input" value={apt.number} onChange={e=>setApt({...apt, number:e.target.value})} required data-testid="apt-number-input"/></div>
            <div><label className="ph-label">Torre</label><input className="ph-input" value={apt.tower} onChange={e=>setApt({...apt, tower:e.target.value})} required/></div>
            <div><label className="ph-label">Propietario</label><input className="ph-input" value={apt.owner_name} onChange={e=>setApt({...apt, owner_name:e.target.value})} required/></div>
            <div><label className="ph-label">Cuota mensual</label><input type="number" className="ph-input" value={apt.monthly_fee} onChange={e=>setApt({...apt, monthly_fee:parseFloat(e.target.value)})} required/></div>
            <button className="ph-btn-primary w-full" data-testid="save-apt-btn">Crear</button>
          </form>
        </Modal>
      )}

      {showUser && (
        <Modal title="Nuevo usuario" onClose={() => setShowUser(false)}>
          <form onSubmit={createUser} className="space-y-3">
            <div><label className="ph-label">Nombre</label><input className="ph-input" value={user.name} onChange={e=>setUser({...user, name:e.target.value})} required/></div>
            <div><label className="ph-label">Email</label><input type="email" className="ph-input" value={user.email} onChange={e=>setUser({...user, email:e.target.value})} required/></div>
            <div><label className="ph-label">Contraseña</label><input type="password" className="ph-input" value={user.password} onChange={e=>setUser({...user, password:e.target.value})} required/></div>
            <div><label className="ph-label">Rol</label>
              <select className="ph-input" value={user.role} onChange={e=>setUser({...user, role:e.target.value})}>
                <option value="residente">Residente</option>
                <option value="portero">Portero</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {user.role === "residente" && (
              <div><label className="ph-label">Apartamento</label>
                <select className="ph-input" value={user.apartment_id} onChange={e=>setUser({...user, apartment_id:e.target.value})}>
                  <option value="">— ninguno —</option>
                  {apts.map(a => <option key={a.id} value={a.id}>{a.number} ({a.tower})</option>)}
                </select>
              </div>
            )}
            <button className="ph-btn-primary w-full" data-testid="save-user-btn">Crear</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(26,36,33,0.5)" }} onClick={onClose}>
      <div className="bg-white rounded-lg w-full max-w-md p-6 border" style={{ borderColor: "var(--ph-border)" }} onClick={(e)=>e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold" style={{ fontFamily: "'Cabinet Grotesk'" }}>{title}</h3>
          <button onClick={onClose} className="text-sm" style={{color:"var(--text-soft)"}}>Cerrar</button>
        </div>
        {children}
      </div>
    </div>
  );
}
