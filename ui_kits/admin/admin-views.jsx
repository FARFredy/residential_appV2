/* ============================================================
   PATIO admin — Views: Dashboard, Residentes, Financiero, PQR, Placeholder
   ============================================================ */

function PageHead({ title, sub, action }) {
  return (
    <div className="ad-pagehead">
      <div><h2 className="pt">{title}</h2><div className="ps">{sub}</div></div>
      {action}
    </div>
  );
}

const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

/* ---------------- DASHBOARD ---------------- */
function Dashboard() {
  const d = ADMIN;
  const maxV = Math.max(...d.recaudo.map((r) => r.v));
  return (
    <div>
      <PageHead title="Buenos días, Marcela" sub={`Resumen de ${d.conjunto} · marzo 2026`}
        action={<button className="ad-btn ad-btn-primary"><Icon name="download" size={17} />Generar reporte</button>} />

      <div className="ad-kpis">
        {d.kpis.map((k) => (
          <div className="ad-kpi" key={k.id}>
            <div className="kh">
              <div className={`ki ${k.tone}`}><Icon name={k.icon} size={20} /></div>
            </div>
            <div className="kt">{k.label}</div>
            <div className="kv">{k.value}</div>
            <div className={`kd ${k.dir}`}>
              {k.dir === 'up' && <Icon name="arrow-up-right" size={14} />}
              {k.dir === 'down' && <Icon name="arrow-down-right" size={14} />}
              {k.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="ad-grid">
        {/* recaudo chart */}
        <div className="ad-panel">
          <div className="ph"><h3>Recaudo mensual</h3><a>Ver financiero</a></div>
          <div className="ad-chart">
            {d.recaudo.map((r) => (
              <div className={`ad-bar ${r.on ? 'on' : ''}`} key={r.m}>
                <div className="col" style={{ height: `${(r.v / maxV) * 100}%` }} />
                <div className="bl">{r.m}</div>
              </div>
            ))}
          </div>
          <div className="ad-chart-foot">
            <div>
              <div className="t-micro" style={{ marginBottom: 3 }}>Recaudado en marzo</div>
              <div className="big">{money(4500000)}</div>
            </div>
            <Badge status="aldia">82% de la meta</Badge>
          </div>
        </div>

        {/* actividad */}
        <div className="ad-panel">
          <div className="ph"><h3>Actividad reciente</h3><a>Ver todo</a></div>
          <div className="pb">
            {d.actividad.map((a, i) => (
              <div className="ad-act" key={i}>
                <div className={`ic ${a.tone === 'green' ? 'ad-b-green' : a.tone === 'amber' ? 'ad-b-amber' : 'ad-b-info'}`}>
                  <Icon name={a.ic} size={18} />
                </div>
                <div><div className="at">{a.t}</div><div className="as">{a.s}</div></div>
                <div className="am">{a.m}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* recent movimientos table */}
      <div className="ad-panel" style={{ marginTop: 16 }}>
        <div className="ph"><h3>Últimos movimientos de cartera</h3><a>Ver financiero</a></div>
        <table className="ad-table">
          <thead><tr><th>Unidad</th><th>Concepto</th><th>Estado</th><th className="r">Monto</th></tr></thead>
          <tbody>
            {d.movimientos.map((m, i) => (
              <tr key={i}>
                <td><div className="ad-unit"><div className="av">{m.unit.split('·')[1].trim()}</div>
                  <div><div className="nm">{m.name}</div><div className="sb">{m.unit}</div></div></div></td>
                <td>{m.concepto}</td>
                <td><Badge status={m.estado} /></td>
                <td className="r"><span className="num">{money(m.monto)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- RESIDENTES ---------------- */
function Residentes() {
  const d = ADMIN;
  const [tab, setTab] = useState('todos');
  const rows = d.residentes.filter((r) => tab === 'todos' || (tab === 'mora' ? r.estado === 'moroso' : r.estado === 'aldia'));
  return (
    <div>
      <PageHead title="Residentes" sub={`${d.residentes.length} unidades registradas`}
        action={<button className="ad-btn ad-btn-primary"><Icon name="user-plus" size={17} />Invitar residente</button>} />
      <div className="ad-toolbar">
        <div className="ad-tabs">
          <button className={tab === 'todos' ? 'on' : ''} onClick={() => setTab('todos')}>Todos</button>
          <button className={tab === 'aldia' ? 'on' : ''} onClick={() => setTab('aldia')}>Al día</button>
          <button className={tab === 'mora' ? 'on' : ''} onClick={() => setTab('mora')}>En mora</button>
        </div>
        <div style={{ flex: 1 }} />
        <button className="ad-btn ad-btn-ghost"><Icon name="sliders-horizontal" size={16} />Filtrar</button>
        <button className="ad-btn ad-btn-ghost"><Icon name="download" size={16} />Exportar</button>
      </div>
      <div className="ad-panel">
        <table className="ad-table">
          <thead><tr><th>Residente</th><th>Teléfono</th><th>Coeficiente</th><th>Estado</th><th className="r"></th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><div className="ad-unit"><div className="av">{initials(r.name)}</div>
                  <div><div className="nm">{r.name}</div><div className="sb">{r.unit}</div></div></div></td>
                <td><span className="num">{r.tel}</span></td>
                <td><span className="num">{r.coef}</span></td>
                <td><Badge status={r.estado} /></td>
                <td className="r"><Icon name="chevron-right" size={18} style={{ color: 'var(--ink-3)' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- FINANCIERO ---------------- */
function Financiero() {
  const d = ADMIN;
  const totalMora = d.cartera.reduce((s, c) => s + c.saldo, 0);
  return (
    <div>
      <PageHead title="Financiero" sub="Cartera y recaudo · marzo 2026"
        action={<button className="ad-btn ad-btn-primary"><Icon name="file-text" size={17} />Estado de cartera</button>} />
      <div className="ad-kpis" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="ad-kpi"><div className="kh"><div className="ki green"><Icon name="trending-up" size={20} /></div></div>
          <div className="kt">Recaudado en marzo</div><div className="kv">{money(4500000)}</div><div className="kd up"><Icon name="arrow-up-right" size={14} />+9% vs febrero</div></div>
        <div className="ad-kpi"><div className="kh"><div className="ki clay"><Icon name="alert-triangle" size={20} /></div></div>
          <div className="kt">Cartera vencida</div><div className="kv">{money(totalMora)}</div><div className="kd down">{d.cartera.length} unidades en mora</div></div>
        <div className="ad-kpi"><div className="kh"><div className="ki info"><Icon name="target" size={20} /></div></div>
          <div className="kt">Meta del mes</div><div className="kv">82%</div><div className="kd muted">$ 4.5M de $ 5.5M</div></div>
      </div>
      <div className="ad-panel">
        <div className="ph"><h3>Cartera vencida</h3><a>Enviar recordatorios</a></div>
        <table className="ad-table">
          <thead><tr><th>Unidad</th><th className="r">Saldo</th><th className="r">Días de mora</th><th>Estado</th><th className="r"></th></tr></thead>
          <tbody>
            {d.cartera.map((c, i) => (
              <tr key={i}>
                <td><div className="ad-unit"><div className="av">{initials(c.name)}</div>
                  <div><div className="nm">{c.name}</div><div className="sb">{c.unit}</div></div></div></td>
                <td className="r"><span className="num">{money(c.saldo)}</span></td>
                <td className="r"><span className="num">{c.dias} días</span></td>
                <td><Badge status={c.estado} /></td>
                <td className="r"><button className="ad-btn ad-btn-ghost" style={{ padding: '7px 12px', fontSize: 13 }}><Icon name="bell" size={14} />Recordar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- PQR ---------------- */
function PQR() {
  const d = ADMIN.pqr;
  const cols = [
    { key: 'abierto', label: 'Abiertos', items: d.abierto, badge: 'ad-b-info' },
    { key: 'proceso', label: 'En proceso', items: d.proceso, badge: 'ad-b-amber' },
    { key: 'resuelto', label: 'Resueltos', items: d.resuelto, badge: 'ad-b-green' },
  ];
  return (
    <div>
      <PageHead title="PQR" sub="Peticiones, quejas y reclamos"
        action={<button className="ad-btn ad-btn-primary"><Icon name="plus" size={17} />Registrar PQR</button>} />
      <div className="ad-pqr">
        {cols.map((c) => (
          <div className="ad-col" key={c.key}>
            <h4><span className={`ad-badge ${c.badge}`} style={{ padding: '3px 9px' }}><span className="d" />{c.label}</span>
              <span className="cnt">{c.items.length}</span></h4>
            {c.items.map((t) => (
              <div className="ad-ticket" key={t.id}>
                <div className="tk">#{t.id} · {t.cat}</div>
                <div className="tt">{t.t}</div>
                <div className="tf"><span className="av">{t.who}</span>{t.unit}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- CONSEJO ---------------- */
function Consejo() {
  const d = ADMIN;
  return (
    <div>
      <PageHead title="Consejo de administración" sub="Junta directiva · periodo 2026"
        action={<button className="ad-btn ad-btn-primary"><Icon name="calendar-plus" size={17} />Programar reunión</button>} />
      <div className="ad-members">
        {d.consejo.map((m, i) => (
          <div className="ad-member" key={i}>
            <div className="av">{m.initials}</div>
            <div className="mn">{m.name}</div>
            <div className="mr">{m.role}</div>
            <div className="mu">{m.unit}</div>
            <div className="mt"><Icon name="phone" size={13} />{m.tel}</div>
          </div>
        ))}
      </div>
      <div className="ad-grid" style={{ marginTop: 16 }}>
        <div className="ad-panel">
          <div className="ph"><h3>Tareas del consejo</h3><a>Nueva tarea</a></div>
          <table className="ad-table">
            <thead><tr><th>Tarea</th><th>Responsable</th><th>Vence</th><th>Estado</th></tr></thead>
            <tbody>
              {d.consejoTareas.map((t, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{t.t}</td>
                  <td>{t.resp}</td>
                  <td><span className="num">{t.vence}</span></td>
                  <td><Badge status={t.estado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ad-panel">
          <div className="ph"><h3>Decisiones recientes</h3><a>Ver actas</a></div>
          <div className="pb">
            {d.consejoDecisiones.map((x, i) => (
              <div className="ad-act" key={i}>
                <div className="ic ad-b-green"><Icon name="gavel" size={18} /></div>
                <div><div className="at">{x.t}</div><div className="as">{x.fecha} · {x.votos}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- ASAMBLEAS ---------------- */
function Asambleas() {
  const a = ADMIN.asamblea;
  const total = a.votacion.opciones.reduce((s, o) => s + o.v, 0);
  return (
    <div>
      <PageHead title="Asambleas" sub="Ley 675 · quórum por coeficiente"
        action={<button className="ad-btn ad-btn-primary"><Icon name="calendar-plus" size={17} />Convocar asamblea</button>} />
      <div className="ad-grid">
        <div className="ad-panel pb pad">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div className="t-micro" style={{ color: 'var(--info)', marginBottom: 4 }}>{a.estado}</div>
              <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>{a.titulo}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 3 }}>{a.fecha} · {a.lugar}</div>
            </div>
            <div className="ad-quorum-ring" style={{ background: `conic-gradient(var(--green) ${a.quorum}%, var(--surface-3) 0)` }}>
              <span>{a.quorum}%</span>
            </div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-2)', marginBottom: 14 }}>
            <strong style={{ color: 'var(--ink)' }}>{a.presentes}</strong> de {a.total} coeficientes presentes · quórum deliberatorio alcanzado.
          </div>
          <div className="t-micro" style={{ marginBottom: 12 }}>Orden del día</div>
          {a.orden.map((o, i) => (
            <div key={i} style={{ display: 'flex', gap: 11, alignItems: 'center', padding: '9px 0', borderBottom: i < a.orden.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 11, flex: 'none' }}>{i + 1}</span>
              <span style={{ fontSize: 14 }}>{o}</span>
            </div>
          ))}
        </div>
        <div className="ad-panel pb pad">
          <div className="t-micro" style={{ marginBottom: 4 }}>Votación en curso</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{a.votacion.pregunta}</div>
          <div style={{ fontSize: 12.5, color: 'var(--warning)', fontWeight: 600, marginBottom: 16 }}>⏱ {a.votacion.cierre}</div>
          {a.votacion.opciones.map((o, i) => (
            <div key={o.k} className={`ad-result ${i === 1 ? 'b' : i === 2 ? 'c' : ''}`}>
              <div className="rl"><span>{o.k}</span><span>{o.v} · {Math.round((o.v / total) * 100)}%</span></div>
              <div className="rt"><div className="rf" style={{ width: `${(o.v / total) * 100}%` }} /></div>
            </div>
          ))}
          <button className="ad-btn ad-btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}><Icon name="bar-chart-3" size={16} />Cerrar votación y publicar acta</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- PORTERÍA ---------------- */
function Porteria() {
  const d = ADMIN;
  const tone = (e) => e === 'en portería' ? 'porvencer' : e === 'dentro' ? 'abierto' : e === 'salió' ? 'resuelto' : 'pagado';
  const label = (e) => e === 'en portería' ? 'En portería' : e === 'dentro' ? 'Dentro' : e === 'salió' ? 'Salió' : 'Entregado';
  return (
    <div>
      <PageHead title="Portería" sub="Control de accesos en tiempo real"
        action={<button className="ad-btn ad-btn-primary"><Icon name="download" size={17} />Exportar minuta</button>} />
      <div className="ad-kpis">
        {d.porteriaKpis.map((k) => (
          <div className="ad-kpi" key={k.label}>
            <div className="kh"><div className={`ki ${k.tone}`}><Icon name={k.icon} size={20} /></div></div>
            <div className="kt">{k.label}</div>
            <div className="kv" style={{ fontSize: k.value.length > 4 ? 20 : 28 }}>{k.value}</div>
          </div>
        ))}
      </div>
      <div className="ad-panel">
        <div className="ph"><h3>Movimientos de hoy</h3><a>Ver bitácora completa</a></div>
        <table className="ad-table">
          <thead><tr><th>Persona / guía</th><th>Unidad</th><th>Tipo</th><th>Hora</th><th>Estado</th></tr></thead>
          <tbody>
            {d.ingresos.map((g, i) => (
              <tr key={i}>
                <td><div className="ad-unit"><div className="av"><Icon name={g.tipo.includes('Domicilio') || g.tipo.includes('Paquete') ? 'package' : 'user-round'} size={16} /></div>
                  <div className="nm">{g.nombre}</div></div></td>
                <td>{g.unit}</td>
                <td>{g.tipo}</td>
                <td><span className="num">{g.hora}</span></td>
                <td><Badge status={tone(g.estado)}>{label(g.estado)}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- PLACEHOLDER ---------------- */
function Placeholder({ view }) {
  const map = {
    comunicados: ['megaphone', 'Comunicados', 'Publica circulares con confirmación de lectura, segmentadas por torre o unidad.'],
  };
  const [ic, title, sub] = map[view] || ['layout-dashboard', 'Sección', ''];
  return (
    <div>
      <PageHead title={title} sub={sub} />
      <div className="ad-panel pb pad" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '70px 20px', textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
          <Icon name={ic} size={30} />
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 14, color: 'var(--ink-2)', maxWidth: 380, lineHeight: 1.5 }}>
          Módulo incluido en Patio. Esta vista del UI kit queda intencionalmente como muestra — el panel real replica el patrón de las demás secciones.
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard, Residentes, Financiero, PQR, Consejo, Asambleas, Porteria, Placeholder, PageHead });
