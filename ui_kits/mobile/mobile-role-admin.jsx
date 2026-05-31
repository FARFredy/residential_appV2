/* ============================================================
   PATIO mobile — Perfil ADMINISTRADOR (móvil)
   Self-contained experience: own tabs + sheets.
   ============================================================ */

const ADMIN_DIR = [
  { unit: 'Torre A · 501', name: 'Daniela Restrepo', estado: 'aldia' },
  { unit: 'Torre A · 902', name: 'Valentina Ortiz', estado: 'aldia' },
  { unit: 'Torre B · 302', name: 'Andrés Cárdenas', estado: 'porvencer' },
  { unit: 'Torre B · 706', name: 'Sara Villamil', estado: 'aldia' },
  { unit: 'Torre C · 108', name: 'Lucía Mejía', estado: 'vencido' },
  { unit: 'Torre C · 410', name: 'Roberto Salcedo', estado: 'aldia' },
];
const ADMIN_ACT = [
  { ic: 'check-circle-2', tone: '', t: 'Pago recibido · Torre A 501', s: '$ 450.000 · hace 2 h' },
  { ic: 'message-square-warning', tone: 'amber', t: 'Nuevo PQR #0124', s: 'Ruido · Torre C 108 · hace 5 h' },
  { ic: 'shield-check', tone: 'info', t: 'Visita registrada', s: 'Carlos Gómez · Torre B 302 · hace 6 h' },
];

function AdminHead() {
  return (
    <div className="pa-head">
      <div className="grow">
        <div className="pa-hello">Panel · Los Almendros</div>
        <div className="pa-name">Hola, Marcela</div>
        <span className="pa-unit" style={{ marginTop: 5 }}><Icon name="building-2" size={13} />Administradora</span>
      </div>
      <div className="pa-avatar">MR</div>
    </div>
  );
}

function AdminHome({ go, openSheet }) {
  const d = PATIO_DATA;
  const quick = [
    { icon: 'wallet', label: 'Cartera', act: () => go('cartera') },
    { icon: 'message-square-warning', label: 'PQR', act: () => go('pqr') },
    { icon: 'megaphone', label: 'Comunicar', act: () => openSheet('comunicar') },
    { icon: 'vote', label: 'Asamblea', act: () => openSheet('asamblea') },
  ];
  return (
    <React.Fragment>
      <AdminHead />
      <div className="pa-main pa-fade">
        <div className="pa-kpis2" style={{ marginBottom: 18 }}>
          {d.adminKpis.map((k) => (
            <div className="pa-kpi" key={k.label}>
              <div className={`ki ${k.tone}`}><Icon name={k.icon} size={18} /></div>
              <div className="kv">{k.value}</div>
              <div className="kt">{k.label}</div>
            </div>
          ))}
        </div>

        <Sec title="Acciones" />
        <div className="pa-quick">
          {quick.map((q) => (
            <div className="q" key={q.label} onClick={q.act}>
              <div className="qi"><Icon name={q.icon} size={24} /></div>
              <div className="ql">{q.label}</div>
            </div>
          ))}
        </div>

        <Sec title="Actividad reciente" />
        <div className="pa-list">
          {ADMIN_ACT.map((a, i) => (
            <Row key={i} icon={a.ic} tone={a.tone} title={a.t} sub={a.s} chevron={false} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function AdminCartera({ openSheet }) {
  const d = PATIO_DATA;
  const total = d.morosos.reduce((s, m) => s + m.saldo, 0);
  return (
    <React.Fragment>
      <Header variant="title" title="Cartera" />
      <div className="pa-main pa-fade">
        <div className="pa-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div className="t-micro" style={{ marginBottom: 4 }}>Cartera vencida</div>
            <div className="t-balance" style={{ fontSize: 26, color: 'var(--expense)' }}>{money(total)}</div>
          </div>
          <Btn variant="primary" pill icon="bell" onClick={() => openSheet('recordatorio')}>Recordar a todos</Btn>
        </div>
        <Sec title="Unidades en mora" />
        <div className="pa-list">
          {d.morosos.map((m, i) => (
            <div className="pa-row" key={i}>
              <div className="ic" style={{ background: 'var(--expense-soft)', color: 'var(--expense)' }}>
                <Icon name="alert-triangle" size={20} />
              </div>
              <div className="bd"><div className="ttl">{m.name}</div><div className="sb">{m.unit} · {m.dias} días de mora</div></div>
              <span className="amt" style={{ color: 'var(--expense)' }}>{money(m.saldo)}</span>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function AdminPqr() {
  const d = PATIO_DATA;
  const [f, setF] = useState('abierto');
  const list = d.pqrList.filter((p) => f === 'todos' || p.estado === f);
  return (
    <React.Fragment>
      <Header variant="title" title="PQR" />
      <div className="pa-main pa-fade">
        <div className="pa-seg" style={{ marginBottom: 18 }}>
          {[['abierto', 'Abiertos'], ['proceso', 'En proceso'], ['resuelto', 'Resueltos']].map(([k, l]) => (
            <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>
          ))}
        </div>
        <div className="pa-list">
          {list.map((p) => (
            <Row key={p.id} icon="message-square-warning" tone={p.estado === 'abierto' ? 'info' : p.estado === 'proceso' ? 'amber' : ''}
              title={p.t} sub={`#${p.id} · ${p.cat}`}
              badge={<Badge status={p.estado === 'abierto' ? 'abierto' : p.estado === 'proceso' ? 'proceso' : 'resuelto'} />} />
          ))}
          {list.length === 0 && <p className="t-sm" style={{ textAlign: 'center', padding: 20 }}>Sin PQR en este estado.</p>}
        </div>
      </div>
    </React.Fragment>
  );
}

function AdminResidentes() {
  return (
    <React.Fragment>
      <Header variant="title" title="Residentes" />
      <div className="pa-main pa-fade">
        <div className="ad-mini-search" style={{ display: 'flex', alignItems: 'center', gap: 9, background: 'var(--surface-2)', border: '1px solid var(--hairline)', borderRadius: 'var(--r-pill)', padding: '11px 15px', marginBottom: 18, color: 'var(--ink-3)' }}>
          <Icon name="search" size={17} /><span style={{ fontSize: 14 }}>Buscar unidad o residente…</span>
        </div>
        <div className="pa-list">
          {ADMIN_DIR.map((r, i) => (
            <div className="pa-row" key={i}>
              <div className="ic" style={{ background: 'var(--surface-2)', color: 'var(--ink-2)', fontWeight: 700, fontSize: 13 }}>
                {r.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </div>
              <div className="bd"><div className="ttl">{r.name}</div><div className="sb">{r.unit}</div></div>
              <Badge status={r.estado} />
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function AdminPerfil({ onLogout, palette, mode, setTheme }) {
  return (
    <React.Fragment>
      <Header variant="title" title="Perfil" />
      <div className="pa-main pa-fade">
        <div className="pa-profcard">
          <div className="av">MR</div>
          <div style={{ flex: 1 }}>
            <div className="pn">Marcela Ríos</div>
            <div className="pe">admin@losalmendros.co</div>
            <span className="pa-unit" style={{ marginTop: 8 }}><Icon name="building-2" size={13} />Administradora</span>
          </div>
        </div>
        <Sec title="Apariencia" />
        <AppearanceCard palette={palette} mode={mode} setTheme={setTheme} />
        <div className="pa-settings" style={{ marginTop: 16 }}>
          <div className="pa-setrow danger" onClick={onLogout}>
            <div className="si"><Icon name="log-out" size={19} /></div>
            <div className="sl">Cerrar sesión</div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

/* ---- sheets ---- */
function ComunicarSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  const [seg, setSeg] = useState('Todo el conjunto');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>Comunicado publicado</h2>
        <p className="lead">Se envió a {seg.toLowerCase()}. Verás la confirmación de lectura por residente.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Nuevo comunicado</h2>
      <p className="lead">Con confirmación de lectura (válido como notificación formal).</p>
      <div className="pa-field"><label>Título</label><input className="pa-input" placeholder="Ej. Corte de agua programado" /></div>
      <div className="pa-field"><label>Mensaje</label><textarea className="pa-input" rows="3" style={{ resize: 'none', fontFamily: 'var(--font-sans)' }} placeholder="Escribe el comunicado…" /></div>
      <div className="t-micro" style={{ margin: '6px 0 10px' }}>Enviar a</div>
      <div className="pa-chips">
        {['Todo el conjunto', 'Torre A', 'Torre B', 'Torre C', 'Solo morosos'].map((c) => (
          <div key={c} className={`pa-chip ${seg === c ? 'on' : ''}`} onClick={() => setSeg(c)}>{c}</div>
        ))}
      </div>
      <Btn variant="primary" size="lg" block pill icon="send" onClick={() => setStep('ok')} style={{ marginTop: 18 }}>Publicar comunicado</Btn>
    </React.Fragment>
  );
}

function RecordatorioSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>Recordatorios enviados</h2>
        <p className="lead">Se notificó por push y WhatsApp a las 3 unidades en mora con su saldo y enlace de pago.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Enviar recordatorios</h2>
      <p className="lead">Se enviará a las 3 unidades con cartera vencida.</p>
      <div className="pa-kv"><span className="k">Canal</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Push + WhatsApp</span></div>
      <div className="pa-kv"><span className="k">Incluye</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Saldo + enlace de pago PSE</span></div>
      <Btn variant="primary" size="lg" block pill icon="bell" onClick={() => setStep('ok')} style={{ marginTop: 18 }}>Enviar a 3 unidades</Btn>
    </React.Fragment>
  );
}

function AsambleaAdminSheet({ onClose }) {
  const a = PATIO_DATA.asamblea;
  const total = a.votacion.opciones.reduce((s, o) => s + o.v, 0);
  return (
    <React.Fragment>
      <h2>{a.titulo}</h2>
      <p className="lead">{a.fecha} · {a.estado}</p>
      <div className="pa-quorum" style={{ marginBottom: 16 }}>
        <div className="ring" style={{ background: `conic-gradient(var(--green) ${a.quorum}%, var(--surface-3) 0)` }}>
          <span style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a.quorum}%</span>
        </div>
        <div className="qd"><div className="qt">Quórum {a.quorum}%</div><div className="qs">Alcanzado el mínimo del 51% para decidir.</div></div>
      </div>
      <div className="t-micro" style={{ marginBottom: 10 }}>{a.votacion.pregunta}</div>
      {a.votacion.opciones.map((o, i) => (
        <div key={o.k} className={`pa-result ${i === 1 ? 'b' : i === 2 ? 'c' : ''}`}>
          <div className="rl"><span>{o.k}</span><span>{Math.round((o.v / total) * 100)}%</span></div>
          <div className="rt"><div className="rf" style={{ width: `${(o.v / total) * 100}%` }} /></div>
        </div>
      ))}
      <Btn variant="secondary" block pill onClick={onClose} style={{ marginTop: 14 }}>Cerrar</Btn>
    </React.Fragment>
  );
}

function AdminNav({ tab, go }) {
  const items = [
    { id: 'home', icon: 'layout-dashboard', label: 'Inicio' },
    { id: 'cartera', icon: 'wallet', label: 'Cartera' },
    { id: 'pqr', icon: 'message-square-warning', label: 'PQR' },
    { id: 'residentes', icon: 'users', label: 'Residentes' },
    { id: 'perfil', icon: 'user', label: 'Perfil' },
  ];
  return (
    <nav className="pa-nav">
      {items.map((it) => (
        <button key={it.id} className={`pa-navitem ${tab === it.id ? 'on' : ''}`} onClick={() => go(it.id)}>
          <span className="pill"><Icon name={it.icon} size={21} /></span>{it.label}
        </button>
      ))}
    </nav>
  );
}

function AdminExperience({ onLogout, palette, mode, setTheme }) {
  const [tab, setTab] = useState('home');
  const [sheet, setSheet] = useState(null);
  const [open, setOpen] = useState(false);
  const openSheet = (t, p) => { setSheet({ t, p }); setOpen(true); };
  const closeSheet = () => setOpen(false);
  const go = (t) => { setOpen(false); setTab(t); };
  const screen = {
    home: <AdminHome key="ah" go={go} openSheet={openSheet} />,
    cartera: <AdminCartera key="ac" openSheet={openSheet} />,
    pqr: <AdminPqr key="ap" />,
    residentes: <AdminResidentes key="ar" />,
    perfil: <AdminPerfil key="apf" onLogout={onLogout} palette={palette} mode={mode} setTheme={setTheme} />,
  }[tab];
  const body = sheet && {
    comunicar: <ComunicarSheetContent onClose={closeSheet} />,
    recordatorio: <RecordatorioSheetContent onClose={closeSheet} />,
    asamblea: <AsambleaAdminSheet onClose={closeSheet} />,
  }[sheet.t];
  return (
    <div className="pa-root">
      {screen}
      <AdminNav tab={tab} go={go} />
      <Sheet open={open} onClose={closeSheet}>{body}</Sheet>
    </div>
  );
}

Object.assign(window, { AdminExperience });
