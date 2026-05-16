import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { MagnifyingGlass, Buildings } from "@phosphor-icons/react";

export default function Directorio() {
  const [apts, setApts] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      const a = await api.get("/apartments");
      setApts(a.data);
    })();
  }, []);

  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return apts;
    return apts.filter(it =>
      it.number.toLowerCase().includes(k) ||
      it.tower.toLowerCase().includes(k) ||
      it.owner_name.toLowerCase().includes(k)
    );
  }, [apts, q]);

  return (
    <div className="space-y-8" data-testid="directorio-page">
      <div>
        <div className="ph-label">Portería</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Directorio</h1>
      </div>

      <div className="relative max-w-xl">
        <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2" color="#5C6B64"/>
        <input
          className="ph-input pl-10"
          placeholder="Buscar por apto, torre o propietario…"
          value={q}
          onChange={e=>setQ(e.target.value)}
          data-testid="directory-search-input"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(a => (
          <div key={a.id} className="ph-card">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-md" style={{background:"#F7F5F0"}}>
                <Buildings size={22} weight="duotone" color="#2A4B3C"/>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider" style={{color:"var(--text-soft)"}}>{a.tower}</div>
                <div className="font-semibold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>Apto. {a.number}</div>
                <div className="text-sm" style={{color:"var(--text-soft)"}}>{a.owner_name}</div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length===0 && <div className="ph-card text-sm" style={{color:"var(--text-soft)"}}>Sin resultados.</div>}
      </div>
    </div>
  );
}
