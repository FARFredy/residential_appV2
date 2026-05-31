/* ============================================================
   PATIO admin — Sidebar + Topbar shell
   ============================================================ */
const AD_NAV = [
  { id: 'dashboard', icon: 'layout-dashboard', label: 'Inicio' },
  { id: 'residentes', icon: 'users', label: 'Residentes' },
  { id: 'financiero', icon: 'wallet', label: 'Financiero' },
  { id: 'pqr', icon: 'message-square-warning', label: 'PQR', badge: 3 },
  { id: 'porteria', icon: 'shield-check', label: 'Portería' },
  { id: 'asambleas', icon: 'vote', label: 'Asambleas' },
  { id: 'consejo', icon: 'gavel', label: 'Consejo' },
  { id: 'comunicados', icon: 'megaphone', label: 'Comunicados' },
];

function Sidebar({ view, go }) {
  const d = ADMIN;
  return (
    <aside className="ad-side">
      <div className="ad-brand">
        <img src="../../assets/patio-mark.svg" alt="Patio" />
        <span className="w">Patio<span className="dot">.</span></span>
      </div>

      <div className="ad-conj">
        <div className="ci"><Icon name="building-2" size={17} /></div>
        <div className="cn">
          <div className="t">Los Almendros</div>
          <div className="s">124 unidades · Bogotá</div>
        </div>
        <span className="ch"><Icon name="chevrons-up-down" size={15} /></span>
      </div>

      <div className="ad-navlabel">Gestión</div>
      <nav className="ad-nav">
        {AD_NAV.map((n) => (
          <button key={n.id} className={`ad-navitem ${view === n.id ? 'on' : ''}`} onClick={() => go(n.id)}>
            <Icon name={n.icon} size={19} />
            {n.label}
            {n.badge && <span className="badge">{n.badge}</span>}
          </button>
        ))}
      </nav>

      <div className="spacer" />
      <div className="ad-navlabel">Cuenta</div>
      <nav className="ad-nav">
        <button className="ad-navitem"><Icon name="settings" size={19} />Ajustes</button>
        <button className="ad-navitem"><Icon name="circle-help" size={19} />Ayuda</button>
      </nav>
      <div className="ad-userside">
        <div className="av">{d.admin.initials}</div>
        <div><div className="un">{d.admin.name}</div><div className="ur">{d.admin.role}</div></div>
      </div>
    </aside>
  );
}

function ThemeSwitch({ palette, mode, setTheme }) {
  return (
    <div className="ad-theme">
      {PALETTES.map((p) => (
        <button key={p.id} className={`ad-dot ${palette === p.id ? 'on' : ''}`} title={p.name}
          onClick={() => setTheme(p.id, mode)} style={{ background: `linear-gradient(135deg, ${p.sw[0]} 50%, ${p.sw[1]} 50%)` }} />
      ))}
      <span className="ad-theme-sep" />
      <button className="tbtn" onClick={() => setTheme(palette, mode === 'dark' ? 'light' : 'dark')} title="Modo oscuro">
        <Icon name={mode === 'dark' ? 'moon' : 'sun'} size={18} />
      </button>
    </div>
  );
}

function Topbar({ title, palette, mode, setTheme }) {
  return (
    <header className="ad-top">
      <h1>{title}</h1>
      <div className="grow" />
      <div className="ad-search">
        <Icon name="search" size={17} />
        <input placeholder="Buscar unidad, residente o PQR…" />
      </div>
      <ThemeSwitch palette={palette} mode={mode} setTheme={setTheme} />
      <button className="tbtn"><Icon name="bell" size={19} /><span className="dot" /></button>
    </header>
  );
}

Object.assign(window, { Sidebar, Topbar, ThemeSwitch, AD_NAV });
