/* ============================================================
   PATIO mobile — Perfil PORTERÍA (vigilante)
   Self-contained experience: own tabs + sheets.
   ============================================================ */

function GuardHead() {
  const g = PATIO_DATA.guard;
  return (
    <div className="pa-head">
      <div className="grow">
        <div className="pa-hello">Portería · Los Almendros</div>
        <div className="pa-name">Hola, {g.name}</div>
        <span className="pa-turno"><Icon name="clock" size={13} />{g.turno}</span>
      </div>
      <div className="pa-avatar" style={{ background: 'var(--clay)' }}>{g.initials}</div>
    </div>
  );
}

function GuardHome({ go, openSheet }) {
  const d = PATIO_DATA;
  const quick = [
    { icon: 'scan-line', label: 'Escanear', act: () => go('scan') },
    { icon: 'package-plus', label: 'Paquete', act: () => openSheet('paquete') },
    { icon: 'pencil-line', label: 'Novedad', act: () => openSheet('novedad') },
  ];
  return (
    <React.Fragment>
      <GuardHead />
      <div className="pa-main pa-fade">
        <div className="pa-kpis3" style={{ marginBottom: 18 }}>
          {d.guardKpis.map((k) => (
            <div className="pa-kpi" key={k.label}>
              <div className={`ki ${k.tone || 'green'}`}><Icon name={k.icon} size={18} /></div>
              <div className="kv">{k.value}</div>
              <div className="kt">{k.label}</div>
            </div>
          ))}
        </div>

        <Sec title="Acciones" />
        <div className="pa-quick" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          {quick.map((q) => (
            <div className="q" key={q.label} onClick={q.act}>
              <div className="qi"><Icon name={q.icon} size={24} /></div>
              <div className="ql">{q.label}</div>
            </div>
          ))}
        </div>

        <Sec title="Últimos ingresos" action="Ver minuta" onAction={() => go('minuta')} />
        <div className="pa-list">
          {d.ingresos.map((g2, i) => (
            <Row key={i} icon={g2.tipo.includes('Domicilio') || g2.tipo.includes('Paquete') ? 'package' : 'user-round'}
              tone={g2.estado === 'en portería' ? 'amber' : ''}
              title={g2.nombre} sub={`${g2.unidad} · ${g2.tipo}`} chevron={false}
              badge={<span className="pa-badge pa-b-green" style={{ background: 'var(--surface-2)', color: 'var(--ink-2)' }}>{g2.hora}</span>} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function GuardScan({ openSheet }) {
  return (
    <React.Fragment>
      <Header variant="title" title="Escanear" />
      <div className="pa-main pa-fade">
        <div className="pa-scan">
          <div className="frame"><span className="c2" /><span className="c3" /></div>
          <div className="laser" />
          <div className="hint">Apunta al pase QR del visitante</div>
        </div>
        <Btn variant="primary" size="lg" block pill icon="scan-line" onClick={() => openSheet('validar')}>
          Validar pase
        </Btn>
        <p className="t-sm" style={{ textAlign: 'center', marginTop: 14 }}>
          También puedes registrar un ingreso manual buscando la unidad.
        </p>
        <Btn variant="secondary" block pill icon="search" style={{ marginTop: 4 }}>Ingreso manual</Btn>
      </div>
    </React.Fragment>
  );
}

function GuardPaquetes({ openSheet }) {
  const d = PATIO_DATA;
  return (
    <React.Fragment>
      <Header variant="title" title="Paquetería" />
      <div className="pa-main pa-fade">
        <Btn variant="primary" size="lg" block pill icon="package-plus" onClick={() => openSheet('paquete')} style={{ marginBottom: 18 }}>
          Registrar paquete
        </Btn>
        <Sec title="En portería" />
        <div className="pa-list">
          {d.paquetes.map((p) => (
            <Row key={p.id} icon={p.estado === 'pendiente' ? 'package' : 'package-check'} tone={p.estado === 'pendiente' ? 'amber' : ''}
              title={p.desc} sub={p.det} chevron={false}
              badge={<Badge status={p.estado === 'pendiente' ? 'porvencer' : 'resuelto'}>{p.estado === 'pendiente' ? 'Pendiente' : 'Entregado'}</Badge>} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function GuardMinuta({ openSheet }) {
  const d = PATIO_DATA;
  const events = [
    ...d.ingresos.map((g) => ({ t: `${g.nombre} · ${g.tipo}`, s: `${g.unidad} · ${g.hora}` })),
    ...d.novedades.map((n) => ({ t: n.txt, s: n.hora })),
  ];
  return (
    <React.Fragment>
      <Header variant="title" title="Minuta" />
      <div className="pa-main pa-fade">
        <Btn variant="secondary" block pill icon="pencil-line" onClick={() => openSheet('novedad')} style={{ marginBottom: 20 }}>
          Registrar novedad
        </Btn>
        <div className="pa-tl">
          {events.map((e, i) => (
            <div className="ev" key={i}>
              <div className="et">{e.t}</div>
              <div className="es">{e.s}</div>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function GuardPerfil({ onLogout, palette, mode, setTheme }) {
  const g = PATIO_DATA.guard;
  return (
    <React.Fragment>
      <Header variant="title" title="Perfil" />
      <div className="pa-main pa-fade">
        <div className="pa-profcard">
          <div className="av" style={{ background: 'var(--clay)' }}>{g.initials}</div>
          <div style={{ flex: 1 }}>
            <div className="pn">{g.name}</div>
            <div className="pe">Vigilante · Los Almendros</div>
            <span className="pa-turno" style={{ marginTop: 8 }}><Icon name="clock" size={13} />{g.turno}</span>
          </div>
        </div>
        <Sec title="Apariencia" />
        <AppearanceCard palette={palette} mode={mode} setTheme={setTheme} />
        <div className="pa-settings" style={{ marginTop: 16 }}>
          <div className="pa-setrow danger" onClick={onLogout}>
            <div className="si"><Icon name="log-out" size={19} /></div>
            <div className="sl">Cerrar turno y salir</div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

/* ---- sheets ---- */
function ValidarSheetContent({ onClose }) {
  const [step, setStep] = useState('check');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>Ingreso registrado</h2>
        <p className="lead">Carlos Gómez ingresó a las 10:42 a.m. Se notificó a Torre B · 302.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <div className="pa-valid">
        <div className="ok"><Icon name="shield-check" size={34} /></div>
        <h2>Pase válido</h2>
        <p className="lead">Visitante autorizado por el residente.</p>
      </div>
      <div className="pa-kv"><span className="k">Visitante</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Carlos Gómez</span></div>
      <div className="pa-kv"><span className="k">Documento</span><span className="v">C.C. 1.012.448.221</span></div>
      <div className="pa-kv"><span className="k">Autoriza</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>D. Restrepo · Torre B 302</span></div>
      <div className="pa-kv"><span className="k">Vigencia</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, color: 'var(--income)' }}>Válido hoy</span></div>
      <Btn variant="primary" size="lg" block pill icon="log-in" onClick={() => setStep('ok')} style={{ marginTop: 18 }}>
        Registrar ingreso
      </Btn>
    </React.Fragment>
  );
}

function PaqueteSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>Paquete registrado</h2>
        <p className="lead">Se notificó al residente de Torre A · 501. Quedará pendiente de retiro con firma digital.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Registrar paquete</h2>
      <p className="lead">Notifica al residente apenas llega su encomienda.</p>
      <div className="pa-field"><label>Unidad</label><input className="pa-input" defaultValue="Torre A · 501" /></div>
      <div className="pa-field"><label>Descripción</label><input className="pa-input" placeholder="Ej. Caja mediana · Mercado Libre" /></div>
      <div className="t-micro" style={{ margin: '8px 0 10px' }}>Transportadora</div>
      <div className="pa-chips">
        {['Mercado Libre', 'Servientrega', 'Coordinadora', 'Rappi', 'Otra'].map((c, i) => (
          <div key={c} className={`pa-chip ${i === 0 ? 'on' : ''}`}>{c}</div>
        ))}
      </div>
      <Btn variant="primary" size="lg" block pill icon="bell" onClick={() => setStep('ok')} style={{ marginTop: 18 }}>
        Registrar y notificar
      </Btn>
    </React.Fragment>
  );
}

function NovedadSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>Novedad guardada</h2>
        <p className="lead">Quedó registrada en la minuta del turno con sello de tiempo.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Registrar novedad</h2>
      <p className="lead">Queda en la bitácora del turno, visible para el consejo.</p>
      <div className="pa-field">
        <label>Describe la novedad</label>
        <textarea className="pa-input" rows="4" style={{ resize: 'none', fontFamily: 'var(--font-sans)' }} placeholder="Ej. Visitante sin autorización en torre C…" />
      </div>
      <Btn variant="primary" size="lg" block pill icon="save" onClick={() => setStep('ok')}>Guardar en minuta</Btn>
    </React.Fragment>
  );
}

function GuardNav({ tab, go }) {
  const items = [
    { id: 'home', icon: 'home', label: 'Inicio' },
    { id: 'scan', icon: 'scan-line', label: 'Escanear' },
    { id: 'paquetes', icon: 'package', label: 'Paquetes' },
    { id: 'minuta', icon: 'clipboard-list', label: 'Minuta' },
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

function GuardExperience({ onLogout, palette, mode, setTheme }) {
  const [tab, setTab] = useState('home');
  const [sheet, setSheet] = useState(null);
  const [open, setOpen] = useState(false);
  const openSheet = (t, p) => { setSheet({ t, p }); setOpen(true); };
  const closeSheet = () => setOpen(false);
  const go = (t) => { setOpen(false); setTab(t); };
  const screen = {
    home: <GuardHome key="gh" go={go} openSheet={openSheet} />,
    scan: <GuardScan key="gs" openSheet={openSheet} />,
    paquetes: <GuardPaquetes key="gp" openSheet={openSheet} />,
    minuta: <GuardMinuta key="gm" openSheet={openSheet} />,
    perfil: <GuardPerfil key="gpf" onLogout={onLogout} palette={palette} mode={mode} setTheme={setTheme} />,
  }[tab];
  const body = sheet && {
    validar: <ValidarSheetContent onClose={closeSheet} />,
    paquete: <PaqueteSheetContent onClose={closeSheet} />,
    novedad: <NovedadSheetContent onClose={closeSheet} />,
  }[sheet.t];
  return (
    <div className="pa-root">
      {screen}
      <GuardNav tab={tab} go={go} />
      <Sheet open={open} onClose={closeSheet}>{body}</Sheet>
    </div>
  );
}

Object.assign(window, { GuardExperience });
