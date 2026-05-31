/* ============================================================
   PATIO admin — Icon, Badge, demo data
   ============================================================ */
const { useState, useEffect, useRef } = React;

function Icon({ name, size = 20, color, strokeWidth, style = {} }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.lucide) return;
    el.innerHTML = `<i data-lucide="${name}"></i>`;
    try { window.lucide.createIcons({ attrs: { 'stroke-width': strokeWidth || 2 }, nameAttr: 'data-lucide' }); } catch (e) {}
  }, [name, strokeWidth]);
  return <span className="lic" ref={ref} style={{ width: size, height: size, color, ...style }} />;
}

const ADBADGE = {
  aldia:     ['ad-b-green', 'Al día'],
  pagado:    ['ad-b-green', 'Pagado'],
  resuelto:  ['ad-b-green', 'Resuelto'],
  moroso:    ['ad-b-red',   'Moroso'],
  vencido:   ['ad-b-red',   'Vencido'],
  porvencer: ['ad-b-amber', 'Por vencer'],
  abierto:   ['ad-b-info',  'Abierto'],
  proceso:   ['ad-b-amber', 'En proceso'],
};
function Badge({ status, children }) {
  const [cls, label] = ADBADGE[status] || ['ad-b-info', children];
  return <span className={`ad-badge ${cls}`}><span className="d" />{children || label}</span>;
}

function money(n) { return '$ ' + n.toLocaleString('es-CO'); }

const ADMIN = {
  admin: { name: 'Marcela Ríos', initials: 'MR', role: 'Administradora' },
  conjunto: 'Conjunto Los Almendros',
  kpis: [
    { id: 'res', icon: 'users', tone: 'green', label: 'Unidades ocupadas', value: '124', delta: '+3 este mes', dir: 'up' },
    { id: 'rec', icon: 'trending-up', tone: 'info', label: 'Recaudo de marzo', value: '$ 4.5M', delta: '82% de la meta', dir: 'muted' },
    { id: 'car', icon: 'alert-triangle', tone: 'clay', label: 'Cartera vencida', value: '$ 1.28M', delta: '8 unidades', dir: 'down' },
    { id: 'pqr', icon: 'message-square-warning', tone: 'amber', label: 'PQR abiertos', value: '3', delta: '1 sin asignar', dir: 'muted' },
  ],
  recaudo: [
    { m: 'Oct', v: 58 }, { m: 'Nov', v: 64 }, { m: 'Dic', v: 51 },
    { m: 'Ene', v: 72 }, { m: 'Feb', v: 79 }, { m: 'Mar', v: 82, on: true },
  ],
  movimientos: [
    { unit: 'Torre A · 501', name: 'Daniela Restrepo', concepto: 'Cuota administración · marzo', estado: 'pagado', monto: 450000 },
    { unit: 'Torre B · 302', name: 'Andrés Cárdenas', concepto: 'Cuota administración · marzo', estado: 'porvencer', monto: 450000 },
    { unit: 'Torre C · 108', name: 'Lucía Mejía', concepto: 'Cuota administración · marzo', estado: 'moroso', monto: 900000 },
    { unit: 'Torre A · 204', name: 'Jorge Patiño', concepto: 'Parqueadero · marzo', estado: 'pagado', monto: 80000 },
    { unit: 'Torre B · 706', name: 'Sara Villamil', concepto: 'Cuota administración · marzo', estado: 'pagado', monto: 450000 },
  ],
  actividad: [
    { ic: 'check-circle-2', tone: 'green', t: 'Pago recibido · Torre A 501', s: 'Daniela Restrepo · $ 450.000', m: 'hace 2 h' },
    { ic: 'message-square-warning', tone: 'amber', t: 'Nuevo PQR #0124', s: 'Ruido · Torre C 108', m: 'hace 5 h' },
    { ic: 'shield-check', tone: 'info', t: 'Visita registrada', s: 'Carlos Gómez · Torre B 302', m: 'hace 6 h' },
    { ic: 'calendar-check', tone: 'green', t: 'Reserva confirmada', s: 'Salón comunal · Sáb 22 mar', m: 'ayer' },
    { ic: 'user-plus', tone: 'info', t: 'Nuevo residente', s: 'Torre A 204 · Jorge Patiño', m: 'ayer' },
  ],
  residentes: [
    { unit: 'Torre A · 501', name: 'Daniela Restrepo', tel: '300 412 5589', coef: '0,84%', estado: 'aldia' },
    { unit: 'Torre A · 204', name: 'Jorge Patiño', tel: '311 778 2210', coef: '0,79%', estado: 'aldia' },
    { unit: 'Torre B · 302', name: 'Andrés Cárdenas', tel: '320 559 0102', coef: '0,84%', estado: 'porvencer' },
    { unit: 'Torre B · 706', name: 'Sara Villamil', tel: '301 224 6678', coef: '1,02%', estado: 'aldia' },
    { unit: 'Torre C · 108', name: 'Lucía Mejía', tel: '315 880 1190', coef: '0,79%', estado: 'moroso' },
    { unit: 'Torre C · 410', name: 'Mateo Salcedo', tel: '318 442 9087', coef: '0,84%', estado: 'aldia' },
    { unit: 'Torre A · 902', name: 'Valentina Ortiz', tel: '300 991 3321', coef: '1,12%', estado: 'aldia' },
  ],
  cartera: [
    { unit: 'Torre C · 108', name: 'Lucía Mejía', saldo: 900000, dias: 62, estado: 'moroso' },
    { unit: 'Torre A · 715', name: 'Pablo Henao', saldo: 380000, dias: 35, estado: 'moroso' },
    { unit: 'Torre B · 302', name: 'Andrés Cárdenas', saldo: 450000, dias: 8, estado: 'porvencer' },
    { unit: 'Torre C · 503', name: 'Camila Duarte', saldo: 220000, dias: 41, estado: 'moroso' },
  ],
  pqr: {
    abierto: [
      { id: '0125', cat: 'Parqueadero', t: 'Vehículo ocupando parqueadero ajeno en sótano 2', who: 'AC', unit: 'Torre B 302' },
      { id: '0124', cat: 'Ruido', t: 'Ruido excesivo después de las 11 p.m. fin de semana', who: 'LM', unit: 'Torre C 108' },
    ],
    proceso: [
      { id: '0121', cat: 'Aseo', t: 'Acumulación de basura en shut de la torre A', who: 'VO', unit: 'Torre A 902' },
    ],
    resuelto: [
      { id: '0119', cat: 'Mascotas', t: 'Mascota sin correa en zonas comunes', who: 'JP', unit: 'Torre A 204' },
      { id: '0118', cat: 'Mantenimiento', t: 'Luz fundida en pasillo del piso 3', who: 'SV', unit: 'Torre B 706' },
    ],
  },
  consejo: [
    { name: 'Roberto Salcedo', role: 'Presidente', unit: 'Torre C · 410', initials: 'RS', tel: '300 555 1247' },
    { name: 'Valentina Ortiz', role: 'Vicepresidenta', unit: 'Torre A · 902', initials: 'VO', tel: '300 991 3321' },
    { name: 'Sara Villamil', role: 'Tesorera', unit: 'Torre B · 706', initials: 'SV', tel: '301 224 6678' },
    { name: 'Mateo Salcedo', role: 'Vocal', unit: 'Torre C · 410', initials: 'MS', tel: '318 442 9087' },
  ],
  consejoTareas: [
    { t: 'Revisar y aprobar presupuesto 2026', resp: 'Tesorería', estado: 'proceso', vence: '20 mar' },
    { t: 'Cotizar mantenimiento de fachada', resp: 'Roberto S.', estado: 'abierto', vence: '28 mar' },
    { t: 'Definir reglamento de mascotas', resp: 'Comité convivencia', estado: 'resuelto', vence: '10 mar' },
  ],
  consejoDecisiones: [
    { t: 'Aprobado el contrato de vigilancia 2026', fecha: 'Acta 03 · 8 mar', votos: '4 a favor · 0 en contra' },
    { t: 'Ampliación de horario zona BBQ', fecha: 'Acta 02 · 12 feb', votos: '3 a favor · 1 abstención' },
  ],
  asamblea: {
    titulo: 'Asamblea ordinaria 2026', fecha: 'Sáb 30 mar · 9:00 a.m.', lugar: 'Salón comunal',
    estado: 'En curso', quorum: 64, presentes: 79, total: 124,
    orden: ['Verificación de quórum', 'Aprobación del presupuesto 2026', 'Informe de gestión', 'Elección del consejo', 'Proposiciones y varios'],
    votacion: { pregunta: '¿Aprueba el presupuesto de administración 2026?', cierre: 'Cierra en 2 días',
      opciones: [{ k: 'A favor', v: 58 }, { k: 'En contra', v: 12 }, { k: 'Abstención', v: 6 }] },
  },
  porteriaKpis: [
    { icon: 'log-in', tone: 'green', label: 'Ingresos hoy', value: '38' },
    { icon: 'package', tone: 'amber', label: 'Paquetes pendientes', value: '2' },
    { icon: 'users', tone: 'info', label: 'Visitas en el conjunto', value: '11' },
    { icon: 'shield-check', tone: 'green', label: 'Turno activo', value: 'H. Páez' },
  ],
  ingresos: [
    { nombre: 'Carlos Gómez', unit: 'Torre B · 302', tipo: 'Visita · pase QR', hora: '10:42 a.m.', estado: 'dentro' },
    { nombre: 'Rappi · domicilio', unit: 'Torre A · 501', tipo: 'Domicilio', hora: '10:30 a.m.', estado: 'entregado' },
    { nombre: 'Ana Lucía Pérez', unit: 'Torre C · 410', tipo: 'Visita · autorizada', hora: '9:58 a.m.', estado: 'dentro' },
    { nombre: 'Servientrega', unit: 'Torre B · 706', tipo: 'Paquete', hora: '9:15 a.m.', estado: 'en portería' },
    { nombre: 'Diego Marín', unit: 'Torre A · 204', tipo: 'Visita · pase QR', hora: '8:47 a.m.', estado: 'salió' },
  ],
};

/* ---- Theming (palette + dark) ---- */
const PALETTES = [
  { id: 'pino', name: 'Pino', sw: ['#0F6B57', '#D9633C'] },
  { id: 'oceano', name: 'Océano', sw: ['#1466A6', '#E08A3C'] },
  { id: 'vino', name: 'Vino', sw: ['#8C2F4C', '#CB9140'] },
  { id: 'bronce', name: 'Bronce', sw: ['#A65A2E', '#2E7D6E'] },
];
function applyTheme(palette, mode) {
  const el = document.documentElement;
  if (palette && palette !== 'pino') el.setAttribute('data-palette', palette); else el.removeAttribute('data-palette');
  if (mode === 'dark') el.setAttribute('data-theme', 'dark'); else el.removeAttribute('data-theme');
  try { localStorage.setItem('patio-palette', palette || 'pino'); localStorage.setItem('patio-mode', mode || 'light'); } catch (e) {}
}
function readTheme() {
  try { return { palette: localStorage.getItem('patio-palette') || 'pino', mode: localStorage.getItem('patio-mode') || 'light' }; }
  catch (e) { return { palette: 'pino', mode: 'light' }; }
}

Object.assign(window, { Icon, Badge, money, ADMIN, PALETTES, applyTheme, readTheme, useState, useEffect, useRef });
