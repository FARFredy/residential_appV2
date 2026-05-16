import { useCallback, useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Megaphone, Trash } from "@phosphor-icons/react";

export default function Anuncios() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", priority: "info" });

  const load = useCallback(async () => setItems((await api.get("/announcements")).data), []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/announcements", form);
      toast.success("Anuncio publicado");
      setForm({ title:"", body:"", priority:"info" });
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async (id) => {
    if (!confirm("¿Eliminar anuncio?")) return;
    try { await api.delete(`/announcements/${id}`); toast.success("Eliminado"); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const tone = (p) => p==="urgente" ? {bg:"#FDECEC", fg:"#B84B4B"} : p==="importante" ? {bg:"#FAF1E2", fg:"#9A6E1F"} : {bg:"#EAF0EC", fg:"#3B6952"};

  return (
    <div className="space-y-8" data-testid="anuncios-page">
      <div>
        <div className="ph-label">Comunicaciones</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Anuncios a la comunidad</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={submit} className="ph-card space-y-3 lg:col-span-1">
          <div className="flex items-center gap-2 mb-2">
            <Megaphone size={22} weight="duotone" color="#2A4B3C" />
            <h3 className="text-xl font-semibold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Nuevo anuncio</h3>
          </div>
          <div><label className="ph-label">Título</label><input className="ph-input" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} required data-testid="ann-title-input"/></div>
          <div><label className="ph-label">Mensaje</label><textarea rows={5} className="ph-input" value={form.body} onChange={e=>setForm({...form, body:e.target.value})} required data-testid="ann-body-input"/></div>
          <div><label className="ph-label">Prioridad</label>
            <select className="ph-input" value={form.priority} onChange={e=>setForm({...form, priority:e.target.value})}>
              <option value="info">Información</option>
              <option value="importante">Importante</option>
              <option value="urgente">Urgente</option>
            </select>
          </div>
          <button className="ph-btn-primary w-full" data-testid="send-ann-btn">Publicar</button>
        </form>

        <div className="space-y-4 lg:col-span-2">
          {items.length === 0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>No hay anuncios.</div>}
          {items.map(a => {
            const t = tone(a.priority);
            return (
              <div key={a.id} className="ph-card" data-testid={`ann-${a.id}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="ph-badge" style={{background:t.bg, color:t.fg}}>{a.priority}</span>
                      <span className="text-xs" style={{color:"var(--text-soft)"}}>{new Date(a.created_at).toLocaleString("es-CO")}</span>
                    </div>
                    <h4 className="font-semibold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>{a.title}</h4>
                    <p className="text-sm mt-1" style={{color:"var(--text)"}}>{a.body}</p>
                    <p className="text-xs mt-2" style={{color:"var(--text-soft)"}}>Por {a.created_by}</p>
                  </div>
                  <button onClick={() => remove(a.id)} className="p-2 hover:bg-[#F7F5F0] rounded shrink-0">
                    <Trash size={16} color="#B84B4B" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
