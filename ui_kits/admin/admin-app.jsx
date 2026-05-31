/* ============================================================
   PATIO admin — App shell + mount (with theming)
   ============================================================ */
function AdminApp() {
  const [view, setView] = useState('dashboard');
  const init = readTheme();
  const [palette, setPalette] = useState(init.palette);
  const [mode, setMode] = useState(init.mode);
  useEffect(() => { applyTheme(palette, mode); }, [palette, mode]);
  const setTheme = (p, m) => { setPalette(p); setMode(m); };

  const titleMap = {
    dashboard: 'Inicio', residentes: 'Residentes', financiero: 'Financiero', pqr: 'PQR',
    porteria: 'Portería', asambleas: 'Asambleas', consejo: 'Consejo', comunicados: 'Comunicados',
  };
  const body = {
    dashboard: <Dashboard />,
    residentes: <Residentes />,
    financiero: <Financiero />,
    pqr: <PQR />,
    porteria: <Porteria />,
    asambleas: <Asambleas />,
    consejo: <Consejo />,
  }[view] || <Placeholder view={view} />;

  return (
    <div className="ad-app">
      <Sidebar view={view} go={setView} />
      <div className="ad-main">
        <Topbar title={titleMap[view]} palette={palette} mode={mode} setTheme={setTheme} />
        <div className="ad-content" key={view}>{body}</div>
      </div>
    </div>
  );
}

function Root() {
  return (
    <div id="ad-stage">
      <ChromeWindow width={1280} height={812} url="panel.losalmendros.patio.app/inicio"
        tabs={[{ title: 'Patio · Panel de administración' }]}>
        <AdminApp />
      </ChromeWindow>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);

function fitStage() {
  const stage = document.getElementById('ad-stage');
  if (!stage) return;
  const pad = 40;
  const s = Math.min(1, (window.innerWidth - pad) / 1280, (window.innerHeight - pad) / 812);
  stage.style.transform = `scale(${s})`;
}
window.addEventListener('resize', fitStage);
setTimeout(fitStage, 60);
setTimeout(fitStage, 400);
