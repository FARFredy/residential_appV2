/* ============================================================
   PATIO mobile — shared primitives, Icon, and demo data
   Exposes components on window for the screen files.
   ============================================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* ---- Icon: wraps Lucide, rendered imperatively into a stable span ---- */
function Icon({ name, size = 20, color, strokeWidth, style = {} }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.lucide) return;
    el.innerHTML = `<i data-lucide="${name}"></i>`;
    try {
      window.lucide.createIcons({
        attrs: { 'stroke-width': strokeWidth || 2 },
        nameAttr: 'data-lucide',
      });
    } catch (e) {}
  }, [name, strokeWidth]);
  return (
    <span
      className="lic"
      ref={ref}
      style={{ width: size, height: size, color, ...style }}
    />
  );
}

/* ---- Button ---- */
function Btn({ variant = 'primary', size, block, pill, icon, iconRight, children, onClick, style }) {
  const cls = [
    'pa-btn', `pa-btn-${variant}`,
    size === 'lg' ? 'lg' : '', block ? 'block' : '', pill ? 'pill' : '',
  ].filter(Boolean).join(' ');
  return (
    <button className={cls} onClick={onClick} style={style}>
      {icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </button>
  );
}

/* ---- Status badge ---- */
const STATUS = {
  pagado:    { cls: 'pa-b-green', label: 'Pagado' },
  aldia:     { cls: 'pa-b-green', label: 'Al día' },
  confirmada:{ cls: 'pa-b-green', label: 'Confirmada' },
  resuelto:  { cls: 'pa-b-green', label: 'Resuelto' },
  porvencer: { cls: 'pa-b-amber', label: 'Por vencer' },
  proceso:   { cls: 'pa-b-info',  label: 'En proceso' },
  abierto:   { cls: 'pa-b-info',  label: 'Abierto' },
  vencido:   { cls: 'pa-b-red',   label: 'Vencido' },
  pendiente: { cls: 'pa-b-amber', label: 'Pendiente' },
};
function Badge({ status, children }) {
  const s = STATUS[status] || { cls: 'pa-b-info', label: children };
  return (
    <span className={`pa-badge ${s.cls}`}>
      <span className="d" />{children || s.label}
    </span>
  );
}

/* ---- Generic list row ---- */
function Row({ icon, tone = '', title, sub, right, badge, onClick, chevron = true }) {
  return (
    <div className="pa-row" onClick={onClick}>
      {icon && <div className={`ic ${tone}`}><Icon name={icon} size={21} /></div>}
      <div className="bd">
        <div className="ttl">{title}</div>
        {sub && <div className="sb">{sub}</div>}
      </div>
      {right && <span className="amt">{right}</span>}
      {badge}
      {chevron && <span className="chev"><Icon name="chevron-right" size={18} /></span>}
    </div>
  );
}

/* ---- Section heading ---- */
function Sec({ title, action, onAction }) {
  return (
    <div className="pa-sec">
      <h3>{title}</h3>
      {action && <a onClick={onAction}>{action}</a>}
    </div>
  );
}

/* ---- Bottom sheet ---- */
function Sheet({ open, onClose, children }) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    } else {
      setShown(false);
      const t = setTimeout(() => setMounted(false), 380);
      return () => clearTimeout(t);
    }
  }, [open]);
  if (!mounted) return null;
  return (
    <React.Fragment>
      <div className={`pa-scrim ${shown ? 'show' : ''}`} onClick={onClose} />
      <div className={`pa-sheet ${shown ? 'show' : ''}`}>
        <div className="pa-grab" />
        {children}
      </div>
    </React.Fragment>
  );
}

/* ---- Money formatter (CO pesos) ---- */
function money(n) {
  return '$ ' + n.toLocaleString('es-CO');
}

/* ---- Theming: palettes + dark mode ---- */
const PALETTES = [
  { id: 'pino',   name: 'Pino',   sw: ['#0F6B57', '#D9633C'] },
  { id: 'oceano', name: 'Océano', sw: ['#1466A6', '#E08A3C'] },
  { id: 'vino',   name: 'Vino',   sw: ['#8C2F4C', '#CB9140'] },
  { id: 'bronce', name: 'Bronce', sw: ['#A65A2E', '#2E7D6E'] },
];
function applyTheme(palette, mode) {
  const el = document.documentElement;
  if (palette && palette !== 'pino') el.setAttribute('data-palette', palette);
  else el.removeAttribute('data-palette');
  if (mode === 'dark') el.setAttribute('data-theme', 'dark');
  else el.removeAttribute('data-theme');
  try {
    localStorage.setItem('patio-palette', palette || 'pino');
    localStorage.setItem('patio-mode', mode || 'light');
  } catch (e) {}
}
function readTheme() {
  try {
    return { palette: localStorage.getItem('patio-palette') || 'pino', mode: localStorage.getItem('patio-mode') || 'light' };
  } catch (e) { return { palette: 'pino', mode: 'light' }; }
}

/* ---- Pseudo-QR (deterministic from a string) ---- */
function QR({ value = 'PATIO', size = 168 }) {
  const N = 25, cell = size / N;
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rand = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const inFinder = (r, c) => {
    const box = (br, bc) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
    return box(0, 0) || box(0, N - 7) || box(N - 7, 0);
  };
  const mods = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (inFinder(r, c)) continue;
    if (rand() > 0.5) mods.push(<rect key={r + '-' + c} x={c * cell} y={r * cell} width={cell} height={cell} rx={cell * 0.2} />);
  }
  const finder = (br, bc) => (
    <g key={br + '_' + bc}>
      <rect x={bc * cell + cell / 2} y={br * cell + cell / 2} width={6 * cell} height={6 * cell} rx={cell * 1.4} fill="none" stroke="currentColor" strokeWidth={cell} />
      <rect x={(bc + 2) * cell} y={(br + 2) * cell} width={3 * cell} height={3 * cell} rx={cell * 0.7} />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ color: 'var(--ink)', display: 'block' }}>
      <g fill="currentColor">{mods}{finder(0, 0)}{finder(0, N - 7)}{finder(N - 7, 0)}</g>
    </svg>
  );
}

/* ============================================================
   DEMO DATA — Conjunto Los Almendros
   ============================================================ */
const PATIO_DATA = {
  user: { name: 'Daniela', full: 'Daniela Restrepo', initials: 'DR', unit: 'Torre A · 501', email: 'daniela.r@correo.com' },
  conjunto: 'Conjunto Los Almendros',
  balance: 0,
  cuotas: [
    { id: 'c1', mes: 'Cuota de administración · marzo', vence: 'Vence el 15 mar', monto: 450000, estado: 'porvencer' },
    { id: 'c2', mes: 'Parqueadero visitantes · marzo', vence: 'Vence el 15 mar', monto: 80000, estado: 'porvencer' },
    { id: 'c3', mes: 'Cuota de administración · febrero', vence: 'Pagado el 12 feb', monto: 450000, estado: 'pagado' },
    { id: 'c4', mes: 'Cuota de administración · enero', vence: 'Pagado el 9 ene', monto: 450000, estado: 'pagado' },
    { id: 'c5', mes: 'Cuota extraordinaria · fachada', vence: 'Pagado el 20 dic', monto: 220000, estado: 'pagado' },
  ],
  zonas: [
    { id: 'z1', name: 'Salón comunal', cap: 'Hasta 40 personas', icon: 'party-popper', bg: 'var(--primary)', estado: 'Disponible hoy', tarifa: 0 },
    { id: 'z2', name: 'Zona BBQ', cap: '4 asadores', icon: 'flame', bg: 'var(--accent)', estado: '2 cupos hoy', tarifa: 0 },
    { id: 'z3', name: 'Piscina', cap: 'Aforo 25', icon: 'waves', bg: '#1E83B0', estado: 'Disponible', tarifa: 0 },
    { id: 'z4', name: 'Gimnasio', cap: 'Aforo 12', icon: 'dumbbell', bg: 'var(--card-ink)', estado: 'Disponible', tarifa: 0 },
    { id: 'z5', name: 'Teatrino', cap: 'Hasta 60 sillas', icon: 'drama', bg: '#7A3E8F', estado: 'Disponible', tarifa: 60000 },
    { id: 'z6', name: 'Cancha múltiple', cap: 'Fútbol · básquet', icon: 'volleyball', bg: '#2C6BB0', estado: 'Reservada 6 pm', tarifa: 0 },
    { id: 'z7', name: 'Sauna', cap: 'Aforo 6', icon: 'thermometer-sun', bg: '#C2762B', estado: 'Disponible', tarifa: 0 },
    { id: 'z8', name: 'Coworking', cap: '10 puestos', icon: 'briefcase', bg: '#3A7D6B', estado: 'Disponible', tarifa: 0 },
  ],
  paquetes: [
    { id: 'p1', desc: 'Caja · Mercado Libre', det: 'Recibido en portería · hace 1 h', estado: 'pendiente' },
    { id: 'p2', desc: 'Sobre · Servientrega', det: 'Recibido en portería · hace 4 h', estado: 'pendiente' },
    { id: 'p3', desc: 'Domicilio · Rappi', det: 'Entregado en mano · ayer', estado: 'entregado' },
  ],
  pases: [
    { id: 'v1', nombre: 'Carlos Gómez', doc: 'C.C. 1.012.448.221', cuando: 'Hoy · válido hasta 11:59 p.m.', estado: 'activo' },
  ],
  consejo: [
    { name: 'Roberto Salcedo', role: 'Presidente del consejo', unit: 'Torre C · 410', initials: 'RS' },
    { name: 'Marcela Ríos', role: 'Administradora', unit: '—', initials: 'MR' },
    { name: 'Valentina Ortiz', role: 'Consejera', unit: 'Torre A · 902', initials: 'VO' },
    { name: 'Sara Villamil', role: 'Consejera', unit: 'Torre B · 706', initials: 'SV' },
  ],
  asamblea: {
    titulo: 'Asamblea ordinaria 2026',
    fecha: 'Sáb 30 mar · 9:00 a.m.',
    lugar: 'Salón comunal · presencial y virtual',
    estado: 'Convocada',
    quorum: 64,
    asistencia: null,
    orden: ['Verificación de quórum', 'Aprobación del presupuesto 2026', 'Informe de gestión', 'Elección del consejo de administración', 'Proposiciones y varios'],
    votacion: {
      pregunta: '¿Aprueba el presupuesto de administración 2026?',
      cierre: 'Cierra en 2 días',
      opciones: [
        { k: 'A favor', v: 58 },
        { k: 'En contra', v: 12 },
        { k: 'Abstención', v: 6 },
      ],
    },
  },
  guard: { name: 'Hernán Páez', initials: 'HP', turno: 'Turno 6 a.m. – 2 p.m.' },
  guardKpis: [
    { icon: 'log-in', tone: '', label: 'Ingresos hoy', value: '38' },
    { icon: 'package', tone: 'amber', label: 'Paquetes en portería', value: '2' },
    { icon: 'users', tone: 'info', label: 'Visitas en el conjunto', value: '11' },
  ],
  ingresos: [
    { nombre: 'Carlos Gómez', unidad: 'Torre B · 302', tipo: 'Visita · pase QR', hora: '10:42 a.m.', estado: 'dentro' },
    { nombre: 'Rappi · domicilio', unidad: 'Torre A · 501', tipo: 'Domicilio', hora: '10:30 a.m.', estado: 'entregado' },
    { nombre: 'Ana Lucía Pérez', unidad: 'Torre C · 410', tipo: 'Visita · autorizada', hora: '9:58 a.m.', estado: 'dentro' },
    { nombre: 'Servientrega', unidad: 'Torre B · 706', tipo: 'Paquete', hora: '9:15 a.m.', estado: 'en portería' },
  ],
  novedades: [
    { txt: 'Cambio de turno recibido sin novedad', hora: '6:00 a.m.' },
    { txt: 'Luminaria del parqueadero sótano 1 reportada a mantenimiento', hora: '7:20 a.m.' },
  ],
  adminKpis: [
    { icon: 'trending-up', tone: 'green', label: 'Recaudo de marzo', value: '$ 4.5M' },
    { icon: 'alert-triangle', tone: 'clay', label: 'Cartera vencida', value: '$ 1.95M' },
    { icon: 'message-square-warning', tone: 'amber', label: 'PQR abiertos', value: '3' },
    { icon: 'users', tone: 'info', label: 'Unidades', value: '124' },
  ],
  morosos: [
    { unit: 'Torre C · 108', name: 'Lucía Mejía', saldo: 900000, dias: 62 },
    { unit: 'Torre A · 715', name: 'Pablo Henao', saldo: 380000, dias: 35 },
    { unit: 'Torre C · 503', name: 'Camila Duarte', saldo: 220000, dias: 41 },
  ],
  pqrList: [
    { id: '0125', cat: 'Parqueadero', t: 'Vehículo en parqueadero ajeno · sótano 2', estado: 'abierto' },
    { id: '0124', cat: 'Ruido', t: 'Ruido excesivo después de las 11 p.m.', estado: 'abierto' },
    { id: '0121', cat: 'Aseo', t: 'Acumulación de basura en shut torre A', estado: 'proceso' },
    { id: '0119', cat: 'Mascotas', t: 'Mascota sin correa en zonas comunes', estado: 'resuelto' },
  ],
  avisos: [
    { id: 'a1', titulo: 'Mantenimiento de tanques de agua', fecha: '14 mar', autor: 'Administración', cat: 'Importante', unread: true,
      excerpt: 'El miércoles 20 de marzo se suspenderá el servicio de agua entre las 8:00 a.m. y la 1:00 p.m.',
      cuerpo: ['El próximo miércoles 20 de marzo realizaremos el lavado y desinfección de los tanques de almacenamiento de agua, una labor obligatoria que hacemos cada seis meses para garantizar agua potable de calidad.',
        'El servicio se suspenderá entre las 8:00 a.m. y la 1:00 p.m. en todas las torres. Te recomendamos almacenar el agua que necesites con anticipación.',
        'Agradecemos tu comprensión. Cualquier inquietud puede ser radicada como PQR desde la aplicación.'] },
    { id: 'a2', titulo: 'Asamblea ordinaria 2026 — convocatoria', fecha: '10 mar', autor: 'Consejo de administración', cat: 'Asamblea', unread: true,
      excerpt: 'Te invitamos a la asamblea ordinaria el sábado 30 de marzo a las 9:00 a.m. en el salón comunal.',
      cuerpo: ['Conforme a la Ley 675, convocamos a la asamblea general ordinaria de copropietarios para el sábado 30 de marzo a las 9:00 a.m. en el salón comunal.',
        'El orden del día incluye la aprobación del presupuesto 2026, el informe de gestión y la elección del nuevo consejo de administración.',
        'Si no puedes asistir, podrás otorgar poder desde la sección de asambleas. El quórum se calcula automáticamente por coeficiente de copropiedad.'] },
    { id: 'a3', titulo: 'Nuevo horario de la zona de BBQ', fecha: '6 mar', autor: 'Administración', cat: 'General', unread: false,
      excerpt: 'A partir de abril la zona BBQ podrá reservarse hasta las 10:00 p.m. los fines de semana.',
      cuerpo: ['Atendiendo las solicitudes de la comunidad, ampliamos el horario de uso de la zona BBQ los viernes, sábados y domingos hasta las 10:00 p.m.',
        'Recuerda dejar el área limpia para el siguiente residente. El incumplimiento reiterado puede suspender el beneficio de reserva.'] },
  ],
  reservasProximas: [
    { id: 'r1', zona: 'Salón comunal', cuando: 'Sáb 22 mar · 4:00–8:00 pm', estado: 'confirmada' },
  ],
};

Object.assign(window, {
  Icon, Btn, Badge, Row, Sec, Sheet, money, STATUS, PATIO_DATA,
  QR, PALETTES, applyTheme, readTheme,
  useState, useEffect, useRef, useCallback,
});
