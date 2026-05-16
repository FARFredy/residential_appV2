import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/api";
import { toast } from "sonner";
import { Buildings, Users, CurrencyDollar, Package, ChartLine, UserCircle } from "@phosphor-icons/react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";

const fmtCOP = (n) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n || 0);
const BAR_RADIUS = [6, 6, 0, 0];

function Stat({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="ph-card">
      <div className="flex items-start justify-between">
        <div>
          <div className="ph-label">{label}</div>
          <div className="text-3xl font-bold mt-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>{value}</div>
          {sub && <div className="text-xs mt-1" style={{ color: "var(--text-soft)" }}>{sub}</div>}
        </div>
        <div className="p-2.5 rounded-md" style={{ background: accent || "#F7F5F0" }}>
          <Icon size={22} weight="duotone" color="#2A4B3C" />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [s, ann] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/announcements"),
        ]);
        setStats(s.data);
        setRecent(ann.data.slice(0, 3));
      } catch (err) {
        // toast.error muestra feedback al usuario; evitamos console.error en producción
        toast.error(errMsg(err));
      }
    })();
  }, []);

  if (!stats) return <div className="text-sm" style={{color:"var(--text-soft)"}}>Cargando…</div>;

  const occData = [
    { name: "Ocupado", value: stats.occupied },
    { name: "Vacante", value: stats.vacant },
  ];
  const payData = [
    { name: "Pagados", value: stats.paid_payments },
    { name: "Pendientes", value: stats.pending_payments },
  ];

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div>
        <div className="ph-label">Panel Administrativo</div>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Resumen del conjunto</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat icon={Buildings} label="Apartamentos" value={stats.total_apartments} sub={`${stats.occupancy_rate}% ocupación`} />
        <Stat icon={Users} label="Residentes" value={stats.total_residents} />
        <Stat icon={CurrencyDollar} label="Cartera pendiente" value={fmtCOP(stats.total_pending_amount)} sub={`${stats.pending_payments} pagos`} />
        <Stat icon={Package} label="Paquetes activos" value={stats.pending_packages} sub={`${stats.open_visitors} visitas en curso`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="ph-card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="ph-label">Ocupación</div>
              <h3 className="text-xl font-semibold mt-1" style={{ fontFamily: "'Cabinet Grotesk'" }}>Estado de unidades</h3>
            </div>
            <ChartLine size={22} weight="duotone" color="#2A4B3C" />
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={occData}>
              <XAxis dataKey="name" stroke="#5C6B64" />
              <YAxis stroke="#5C6B64" allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#2A4B3C" radius={BAR_RADIUS} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ph-card">
          <div className="ph-label">Pagos del periodo</div>
          <h3 className="text-xl font-semibold mt-1 mb-3" style={{ fontFamily: "'Cabinet Grotesk'" }}>Cartera</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={payData} dataKey="value" outerRadius={70} innerRadius={45}>
                <Cell fill="#2A4B3C" />
                <Cell fill="#C27357" />
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="ph-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold" style={{ fontFamily: "'Cabinet Grotesk'" }}>Últimos anuncios</h3>
          <UserCircle size={22} weight="duotone" color="#2A4B3C" />
        </div>
        {recent.length === 0 ? (
          <div className="text-sm" style={{ color: "var(--text-soft)" }}>Aún no hay anuncios.</div>
        ) : (
          <ul className="divide-y" style={{ borderColor: "var(--ph-border)" }}>
            {recent.map(a => (
              <li key={a.id} className="py-3">
                <div className="text-sm font-medium">{a.title}</div>
                <div className="text-xs mt-0.5" style={{ color: "var(--text-soft)" }}>{a.body}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
