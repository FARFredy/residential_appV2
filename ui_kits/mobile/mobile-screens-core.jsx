/* ============================================================
   PATIO mobile — core screens: Header, Login, Home, Perfil, BottomNav
   ============================================================ */

/* ---- Shared appearance (palette + dark) card ---- */
function AppearanceCard({ palette, mode, setTheme }) {
  return (
    <div className="pa-card" style={{ padding: 16 }}>
      <div className="t-micro" style={{ marginBottom: 10 }}>Paleta de color</div>
      <div className="pa-palettes">
        {PALETTES.map((p) => (
          <button key={p.id} className={`pa-pal ${palette === p.id ? 'on' : ''}`} onClick={() => setTheme(p.id, mode)}>
            <span className="sw"><span style={{ background: p.sw[0] }} /><span style={{ background: p.sw[1] }} /></span>
            <span className="nm">{p.name}</span>
          </button>
        ))}
      </div>
      <div className="pa-darkrow">
        <div className="si"><Icon name={mode === 'dark' ? 'moon' : 'sun'} size={19} /></div>
        <div className="sl">Modo oscuro</div>
        <div className={`pa-toggle ${mode === 'dark' ? 'on' : ''}`} onClick={() => setTheme(palette, mode === 'dark' ? 'light' : 'dark')} />
      </div>
    </div>
  );
}

/* ---- Greeting / title header ---- */
function Header({ variant, title, onBell, onAvatar, onBack }) {
  const d = PATIO_DATA;
  if (onBack) {
    return (
      <div className="pa-head" style={{ paddingBottom: 6 }}>
        <button className="pa-iconbtn" onClick={onBack} aria-label="Atrás"><Icon name="chevron-left" size={20} /></button>
        <div className="grow"><div className="pa-title-h" style={{ fontSize: 24 }}>{title}</div></div>
      </div>
    );
  }
  if (variant === 'home') {
    return (
      <div className="pa-head">
        <div className="grow">
          <div className="pa-hello">Hola,</div>
          <div className="pa-name">{d.user.name} 👋</div>
          <span className="pa-unit"><Icon name="map-pin" size={13} />{d.user.unit}</span>
        </div>
        <button className="pa-iconbtn" onClick={onBell} aria-label="Avisos">
          <Icon name="bell" size={20} /><span className="dot" />
        </button>
        <div className="pa-avatar" onClick={onAvatar}>{d.user.initials}</div>
      </div>
    );
  }
  return (
    <div className="pa-head">
      <div className="grow"><div className="pa-title-h">{title}</div></div>
      {onBell && (
        <button className="pa-iconbtn" onClick={onBell}><Icon name="bell" size={20} /><span className="dot" /></button>
      )}
    </div>
  );
}

/* ---- Login (with 3-profile selector) ---- */
function LoginScreen({ onLogin }) {
  const [role, setRole] = useState('residente');
  const roles = [
    { id: 'residente', label: 'Residente', icon: 'house' },
    { id: 'porteria', label: 'Portería', icon: 'shield-check' },
    { id: 'admin', label: 'Admin', icon: 'building-2' },
  ];
  const creds = {
    residente: 'daniela.r@correo.com',
    porteria: 'porteria@losalmendros.co',
    admin: 'admin@losalmendros.co',
  };
  return (
    <div className="pa-login pa-fade">
      <div className="top">
        <img className="mk" src="../../assets/patio-mark.svg" alt="Patio" />
        <h1>Tu comunidad,<br />sin caos.</h1>
        <p className="sub">Cuotas, reservas, asambleas y portería de tu conjunto en un solo lugar.</p>

        <div className="t-micro" style={{ marginBottom: 8, alignSelf: 'flex-start' }}>Ingresar como</div>
        <div className="pa-roles">
          {roles.map((r) => (
            <button key={r.id} className={`pa-role ${role === r.id ? 'on' : ''}`} onClick={() => setRole(r.id)}>
              <Icon name={r.icon} size={20} />{r.label}
            </button>
          ))}
        </div>

        <div className="pa-field">
          <label>Correo electrónico</label>
          <input className="pa-input" type="email" value={creds[role]} readOnly />
        </div>
        <div className="pa-field">
          <label>Contraseña</label>
          <input className="pa-input" type="password" defaultValue="123456" placeholder="••••••••" />
        </div>
        <Btn variant="primary" size="lg" block pill onClick={() => onLogin(role)} style={{ marginTop: 8 }}>
          Ingresar
        </Btn>
      </div>
      <div className="foot">
        ¿Olvidaste tu contraseña? <a onClick={() => onLogin(role)}>Recuperar</a>
      </div>
    </div>
  );
}

/* ---- Home / Inicio ---- */
function HomeScreen({ go, openSheet }) {
  const d = PATIO_DATA;
  const aldia = d.balance === 0;
  const quick = [
    { icon: 'calendar-check', label: 'Reservar', act: () => go('reservas') },
    { icon: 'shield-check', label: 'Portería', act: () => go('porteria') },
    { icon: 'vote', label: 'Asamblea', act: () => go('asambleas') },
    { icon: 'message-square-warning', label: 'PQR', act: () => openSheet('pqr') },
  ];
  const feat = d.avisos[0];
  const asm = d.asamblea;
  return (
    <React.Fragment>
      <Header variant="home" onBell={() => go('avisos')} onAvatar={() => go('perfil')} />
      <div className="pa-main pa-fade">
        {/* hero */}
        <div className="pa-hero">
          <div className="ey">Estado de cuenta · {d.user.unit}</div>
          <div className="bal"><span className="cur">$</span>{aldia ? '0' : d.balance.toLocaleString('es-CO')}</div>
          <div className="sub" style={{ marginBottom: 12 }}>
            {aldia ? 'Tu unidad está al día. Próxima cuota: 1 abr.' : 'Tienes saldo pendiente.'}
          </div>
          <span className="hpill"><span className="d" />Al día</span>
          <div className="pa-hero-actions">
            <Btn variant="onhero" pill onClick={() => go('cuotas')} style={{ flex: 1 }}>Ver cuotas</Btn>
            <Btn variant="ghosthero" pill icon="arrow-down-to-line" onClick={() => go('cuotas')}>Pagar</Btn>
          </div>
        </div>

        {/* quick actions */}
        <Sec title="Accesos rápidos" />
        <div className="pa-quick">
          {quick.map((q) => (
            <div className="q" key={q.label} onClick={q.act}>
              <div className="qi"><Icon name={q.icon} size={24} /></div>
              <div className="ql">{q.label}</div>
            </div>
          ))}
        </div>

        {/* asamblea banner */}
        <Sec title="Tu comunidad" />
        <div className="pa-row" onClick={() => go('asambleas')} style={{ marginBottom: 10 }}>
          <div className="ic info"><Icon name="vote" size={21} /></div>
          <div className="bd"><div className="ttl">{asm.titulo}</div><div className="sb">{asm.fecha} · votación abierta</div></div>
          <span className="chev"><Icon name="chevron-right" size={18} /></span>
        </div>

        {/* featured comunicado */}
        <Sec title="Comunicado destacado" action="Ver todos" onAction={() => go('avisos')} />
        <div className="pa-feat" onClick={() => go('avisos')}>
          <div className="k">{feat.cat} · {feat.fecha}</div>
          <div className="ft">{feat.titulo}</div>
          <div className="fx">{feat.excerpt}</div>
          <div className="fm">Leer más <Icon name="arrow-right" size={14} /></div>
        </div>

        {/* próximas reservas */}
        <Sec title="Próximas reservas" action="Reservar" onAction={() => go('reservas')} />
        <div className="pa-list">
          {d.reservasProximas.map((r) => (
            <Row key={r.id} icon="calendar-check" title={r.zona} sub={r.cuando}
              badge={<Badge status={r.estado} />} chevron={false} onClick={() => go('reservas')} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

/* ---- Perfil ---- */
function PerfilScreen({ go, onLogout, palette, mode, setTheme }) {
  const d = PATIO_DATA;
  const [notif, setNotif] = useState(true);
  const items = [
    { icon: 'bell', label: 'Notificaciones', toggle: true },
    { icon: 'credit-card', label: 'Métodos de pago' },
    { icon: 'home', label: 'Mi unidad' },
    { icon: 'users', label: 'Residentes de mi unidad' },
    { icon: 'file-text', label: 'Documentos del conjunto' },
    { icon: 'circle-help', label: 'Ayuda y soporte' },
  ];
  return (
    <React.Fragment>
      <Header variant="title" title="Perfil" />
      <div className="pa-main pa-fade">
        <div className="pa-profcard">
          <div className="av">{d.user.initials}</div>
          <div style={{ flex: 1 }}>
            <div className="pn">{d.user.full}</div>
            <div className="pe">{d.user.email}</div>
            <span className="pa-unit" style={{ marginTop: 8 }}><Icon name="map-pin" size={13} />{d.user.unit}</span>
          </div>
        </div>

        <Sec title="Apariencia" />
        <AppearanceCard palette={palette} mode={mode} setTheme={setTheme} />

        <Sec title="Ajustes" />
        <div className="pa-settings">
          {items.map((it) => (
            <div className="pa-setrow" key={it.label} onClick={() => it.toggle && setNotif(!notif)}>
              <div className="si"><Icon name={it.icon} size={19} /></div>
              <div className="sl">{it.label}</div>
              {it.toggle
                ? <div className={`pa-toggle ${notif ? 'on' : ''}`} />
                : <span className="chev"><Icon name="chevron-right" size={18} /></span>}
            </div>
          ))}
        </div>

        <div className="pa-settings" style={{ marginTop: 16 }}>
          <div className="pa-setrow danger" onClick={onLogout}>
            <div className="si"><Icon name="log-out" size={19} /></div>
            <div className="sl">Cerrar sesión</div>
          </div>
        </div>
        <div style={{ textAlign: 'center', color: 'var(--ink-3)', fontSize: 12, marginTop: 22 }}>
          Patio · v1.0 · {d.conjunto}
        </div>
      </div>
    </React.Fragment>
  );
}

/* ---- Bottom nav ---- */
function BottomNav({ tab, go }) {
  const items = [
    { id: 'home', icon: 'home', label: 'Inicio' },
    { id: 'cuotas', icon: 'wallet', label: 'Cuotas' },
    { id: 'reservas', icon: 'calendar-check', label: 'Reservas' },
    { id: 'avisos', icon: 'megaphone', label: 'Avisos' },
    { id: 'perfil', icon: 'user', label: 'Perfil' },
  ];
  return (
    <nav className="pa-nav">
      {items.map((it) => (
        <button key={it.id} className={`pa-navitem ${tab === it.id ? 'on' : ''}`} onClick={() => go(it.id)}>
          <span className="pill"><Icon name={it.icon} size={21} /></span>
          {it.label}
        </button>
      ))}
    </nav>
  );
}

Object.assign(window, { Header, AppearanceCard, LoginScreen, HomeScreen, PerfilScreen, BottomNav });
