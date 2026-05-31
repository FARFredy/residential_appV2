/* ============================================================
   PATIO mobile — App shell: login → role experience, theming
   ============================================================ */

/* ---- Resident experience ---- */
function ResidentExperience({ onLogout, palette, mode, setTheme }) {
  const [tab, setTab] = useState('home');
  const [sheet, setSheet] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const openSheet = (type, payload) => { setSheet({ type, payload }); setSheetOpen(true); };
  const closeSheet = () => setSheetOpen(false);
  const go = (t) => { setSheetOpen(false); setTab(t); };

  const isTab = ['home', 'cuotas', 'reservas', 'avisos', 'perfil'].includes(tab);
  const screen = {
    home: <HomeScreen key="home" go={go} openSheet={openSheet} />,
    cuotas: <CuotasScreen key="cuotas" openSheet={openSheet} />,
    reservas: <ReservasScreen key="reservas" openSheet={openSheet} />,
    avisos: <AvisosScreen key="avisos" go={go} />,
    perfil: <PerfilScreen key="perfil" go={go} onLogout={onLogout} palette={palette} mode={mode} setTheme={setTheme} />,
    porteria: <PorteriaScreen key="porteria" go={go} openSheet={openSheet} />,
    asambleas: <AsambleasScreen key="asambleas" go={go} />,
  }[tab];

  const sheetBody = (() => {
    if (!sheet) return null;
    switch (sheet.type) {
      case 'pago': return <PagoSheetContent cuota={sheet.payload} onClose={closeSheet} />;
      case 'reserva': return <ReservaSheetContent zona={sheet.payload} onClose={closeSheet} />;
      case 'visita': return <VisitaSheetContent onClose={closeSheet} />;
      case 'pase': return <PaseSheetContent pase={sheet.payload} onClose={closeSheet} />;
      case 'pqr': return <PqrSheetContent onClose={closeSheet} />;
      case 'docs': return <DocsSheetContent onClose={closeSheet} />;
      default: return null;
    }
  })();

  return (
    <div className="pa-root">
      {screen}
      <BottomNav tab={isTab ? tab : ''} go={go} />
      <Sheet open={sheetOpen} onClose={closeSheet}>{sheetBody}</Sheet>
    </div>
  );
}

/* ---- Root: login + role routing + theming ---- */
function PatioRoot() {
  const init = readTheme();
  const [palette, setPalette] = useState(init.palette);
  const [mode, setMode] = useState(init.mode);
  const [role, setRole] = useState(null); // null = login

  useEffect(() => { applyTheme(palette, mode); }, [palette, mode]);
  const setTheme = (p, m) => { setPalette(p); setMode(m); };

  const dark = mode === 'dark';
  let inner;
  if (!role) {
    inner = <div className="pa-root"><LoginScreen onLogin={(r) => setRole(r)} /></div>;
  } else if (role === 'porteria') {
    inner = <GuardExperience onLogout={() => setRole(null)} palette={palette} mode={mode} setTheme={setTheme} />;
  } else if (role === 'admin') {
    inner = <AdminExperience onLogout={() => setRole(null)} palette={palette} mode={mode} setTheme={setTheme} />;
  } else {
    inner = <ResidentExperience onLogout={() => setRole(null)} palette={palette} mode={mode} setTheme={setTheme} />;
  }

  return (
    <div id="patio-stage">
      <IOSDevice dark={dark}>{inner}</IOSDevice>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<PatioRoot />);

function fitStage() {
  const stage = document.getElementById('patio-stage');
  if (!stage) return;
  const pad = 48;
  const s = Math.min(1, (window.innerWidth - pad) / 402, (window.innerHeight - pad) / 874);
  stage.style.transform = `scale(${s})`;
}
window.addEventListener('resize', fitStage);
setTimeout(fitStage, 60);
setTimeout(fitStage, 400);
