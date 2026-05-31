/* ============================================================
   PATIO mobile — flow screens & sheet contents
   Cuotas + pago · Reservas + booking · Avisos + detail
   Sheets: visita · PQR · documentos
   ============================================================ */

/* ====================== CUOTAS ====================== */
function CuotasScreen({ openSheet }) {
  const d = PATIO_DATA;
  const [filter, setFilter] = useState('pendientes');
  const pend = d.cuotas.filter((c) => c.estado !== 'pagado');
  const paid = d.cuotas.filter((c) => c.estado === 'pagado');
  const list = filter === 'pendientes' ? pend : paid;
  const total = pend.reduce((s, c) => s + c.monto, 0);
  return (
    <React.Fragment>
      <Header variant="title" title="Cuotas" />
      <div className="pa-main pa-fade">
        <div className="pa-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div className="t-micro" style={{ marginBottom: 4 }}>Pendiente por pagar</div>
            <div className="t-balance" style={{ fontSize: 28 }}>{money(total)}</div>
          </div>
          <Btn variant="primary" pill icon="arrow-down-to-line"
            onClick={() => openSheet('pago', pend[0])}>Pagar todo</Btn>
        </div>

        <div className="pa-seg" style={{ marginBottom: 18 }}>
          <button className={filter === 'pendientes' ? 'on' : ''} onClick={() => setFilter('pendientes')}>Pendientes</button>
          <button className={filter === 'pagadas' ? 'on' : ''} onClick={() => setFilter('pagadas')}>Pagadas</button>
        </div>

        <div className="pa-list">
          {list.map((c) => (
            <Row key={c.id} icon="receipt" tone={c.estado === 'pagado' ? '' : 'amber'}
              title={c.mes} sub={c.vence}
              right={money(c.monto)}
              chevron={c.estado !== 'pagado'}
              badge={c.estado === 'pagado' ? <Badge status="pagado" /> : null}
              onClick={() => c.estado !== 'pagado' && openSheet('pago', c)} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function PagoSheetContent({ cuota, onClose }) {
  const [step, setStep] = useState('detail');
  const [method, setMethod] = useState('pse');
  if (!cuota) return null;
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>¡Pago registrado!</h2>
        <p className="lead">Tu pago de {money(cuota.monto)} quedó registrado. Recibirás el comprobante por correo.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Pagar cuota</h2>
      <p className="lead">{cuota.mes}</p>
      <div className="pa-kv"><span className="k">Concepto</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>Administración</span></div>
      <div className="pa-kv"><span className="k">Vence</span><span className="v">15 mar 2026</span></div>
      <div className="pa-kv"><span className="k">Total a pagar</span><span className="v big">{money(cuota.monto)}</span></div>

      <div className="t-micro" style={{ margin: '20px 0 10px' }}>Método de pago</div>
      <div className={`pa-method ${method === 'pse' ? 'on' : ''}`} onClick={() => setMethod('pse')}>
        <div className="mi"><Icon name="landmark" size={18} /></div>
        <div className="ml"><div className="mt">PSE · débito bancario</div><div className="ms">Bancolombia ····4821</div></div>
        <div className="rd" />
      </div>
      <div className={`pa-method ${method === 'card' ? 'on' : ''}`} onClick={() => setMethod('card')}>
        <div className="mi"><Icon name="credit-card" size={18} /></div>
        <div className="ml"><div className="mt">Tarjeta de crédito</div><div className="ms">Visa ····0192</div></div>
        <div className="rd" />
      </div>

      <Btn variant="primary" size="lg" block pill onClick={() => setStep('ok')} style={{ marginTop: 18 }}>
        Pagar {money(cuota.monto)}
      </Btn>
    </React.Fragment>
  );
}

/* ====================== RESERVAS ====================== */
function ReservasScreen({ openSheet }) {
  const d = PATIO_DATA;
  return (
    <React.Fragment>
      <Header variant="title" title="Reservas" />
      <div className="pa-main pa-fade">
        <p className="t-sm" style={{ margin: '0 0 18px' }}>Reserva las zonas comunes de {d.conjunto}.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {d.zonas.map((z) => (
            <div className="pa-zona" key={z.id} onClick={() => openSheet('reserva', z)}>
              <div className="ph" style={{ background: z.bg }}><Icon name={z.icon} size={34} /></div>
              <div className="zb">
                <div className="zt">{z.name}</div>
                <div className="zs"><Icon name="users" size={13} />{z.cap}</div>
                <div className="zs" style={{ color: 'var(--green)', fontWeight: 600, marginTop: 6 }}>
                  <Icon name="circle" size={9} />{z.estado}
                </div>
              </div>
            </div>
          ))}
        </div>

        <Sec title="Mis reservas" />
        <div className="pa-list">
          {d.reservasProximas.map((r) => (
            <Row key={r.id} icon="calendar-check" title={r.zona} sub={r.cuando}
              badge={<Badge status={r.estado} />} chevron={false} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function ReservaSheetContent({ zona, onClose }) {
  const [step, setStep] = useState('form');
  const [day, setDay] = useState('Sáb 22');
  const [slot, setSlot] = useState('4:00 pm');
  if (!zona) return null;
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>¡Reserva confirmada!</h2>
        <p className="lead">{zona.name} · {day} mar · {slot}. Te enviamos el detalle por correo.</p>
        <Btn variant="primary" block pill onClick={onClose}>Listo</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Reservar {zona.name}</h2>
      <p className="lead">{zona.cap} · sin costo para residentes al día.</p>

      <div className="t-micro" style={{ margin: '6px 0 10px' }}>Elige el día</div>
      <div className="pa-chips">
        {['Vie 21', 'Sáb 22', 'Dom 23', 'Lun 24'].map((dy) => (
          <div key={dy} className={`pa-chip ${day === dy ? 'on' : ''}`} onClick={() => setDay(dy)}>{dy}</div>
        ))}
      </div>

      <div className="t-micro" style={{ margin: '18px 0 10px' }}>Franja horaria</div>
      <div className="pa-chips">
        {['8:00 am', '12:00 m', '4:00 pm', '8:00 pm'].map((s) => (
          <div key={s} className={`pa-chip ${slot === s ? 'on' : ''}`} onClick={() => setSlot(s)}>{s}</div>
        ))}
      </div>

      <div className="pa-kv" style={{ marginTop: 18 }}>
        <span className="k">Resumen</span>
        <span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{day} mar · {slot}</span>
      </div>

      <Btn variant="primary" size="lg" block pill onClick={() => setStep('ok')} style={{ marginTop: 18 }}>
        Confirmar reserva
      </Btn>
    </React.Fragment>
  );
}

/* ====================== AVISOS ====================== */
function AvisosScreen({ go }) {
  const d = PATIO_DATA;
  const [sel, setSel] = useState(null);
  if (sel) {
    return (
      <div className="pa-detail pa-fade">
        <button className="pa-back" onClick={() => setSel(null)}><Icon name="chevron-left" size={16} />Avisos</button>
        <div className="meta">
          <Badge status="abierto">{sel.cat}</Badge>
          <span>·</span><span>{sel.fecha} 2026</span>
        </div>
        <h1>{sel.titulo}</h1>
        <div className="body">
          {sel.cuerpo.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="pa-author">
          <div className="av"><Icon name="building-2" size={18} /></div>
          <div><div className="an">{sel.autor}</div><div className="ar">{d.conjunto}</div></div>
        </div>
      </div>
    );
  }
  return (
    <React.Fragment>
      <Header variant="title" title="Avisos" />
      <div className="pa-main pa-fade">
        <div className="pa-list">
          {d.avisos.map((a) => (
            <div className="pa-row" key={a.id} onClick={() => setSel(a)} style={{ alignItems: 'flex-start' }}>
              <div className={`ic ${a.cat === 'Importante' ? 'amber' : a.cat === 'Asamblea' ? 'info' : ''}`}>
                <Icon name={a.cat === 'Asamblea' ? 'vote' : a.cat === 'Importante' ? 'alert-triangle' : 'megaphone'} size={21} />
              </div>
              <div className="bd">
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div className="ttl" style={{ flex: 1 }}>{a.titulo}</div>
                  {a.unread && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--clay)', flex: 'none' }} />}
                </div>
                <div className="sb" style={{ marginTop: 4, lineHeight: 1.45 }}>{a.excerpt}</div>
                <div className="sb" style={{ marginTop: 7, color: 'var(--ink-3)' }}>{a.cat} · {a.fecha}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

/* ====================== ACTION SHEETS ====================== */
function VisitaSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="qrbox" style={{ margin: '4px auto 16px' }}><QR value="PATIO-VIS-7781-CGOMEZ" size={150} /></div>
        <h2>Pase de visita listo</h2>
        <p className="lead">Comparte este código con tu visitante. La portería lo escanea al ingresar. Vence en 24 h.</p>
        <Btn variant="primary" block pill icon="share-2" onClick={onClose}>Compartir pase</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Registrar visita</h2>
      <p className="lead">Genera un pase de ingreso para tu visitante.</p>
      <div className="pa-field"><label>Nombre del visitante</label><input className="pa-input" placeholder="Ej. Carlos Gómez" /></div>
      <div className="pa-field"><label>Documento</label><input className="pa-input" placeholder="C.C. 1.012.…" /></div>
      <div className="t-micro" style={{ margin: '8px 0 10px' }}>¿Cuándo llega?</div>
      <div className="pa-chips">
        {['Ahora', 'Hoy', 'Mañana', 'Otra fecha'].map((c, i) => (
          <div key={c} className={`pa-chip ${i === 0 ? 'on' : ''}`}>{c}</div>
        ))}
      </div>
      <Btn variant="primary" size="lg" block pill icon="qr-code" onClick={() => setStep('ok')} style={{ marginTop: 18 }}>
        Generar pase
      </Btn>
    </React.Fragment>
  );
}

function PqrSheetContent({ onClose }) {
  const [step, setStep] = useState('form');
  const [cat, setCat] = useState('Ruido');
  if (step === 'ok') {
    return (
      <div className="pa-success">
        <div className="ok"><Icon name="check" size={38} strokeWidth={2.5} /></div>
        <h2>PQR radicado</h2>
        <p className="lead">Tu solicitud quedó radicada con el número <strong>#0125</strong>. La administración responderá en máximo 5 días hábiles.</p>
        <Btn variant="primary" block pill onClick={onClose}>Entendido</Btn>
      </div>
    );
  }
  return (
    <React.Fragment>
      <h2>Nuevo PQR</h2>
      <p className="lead">Petición, queja o reclamo con seguimiento formal.</p>
      <div className="t-micro" style={{ margin: '4px 0 10px' }}>Categoría</div>
      <div className="pa-chips">
        {['Ruido', 'Aseo', 'Parqueadero', 'Mascotas', 'Otro'].map((c) => (
          <div key={c} className={`pa-chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</div>
        ))}
      </div>
      <div className="pa-field" style={{ marginTop: 18 }}>
        <label>Describe tu solicitud</label>
        <textarea className="pa-input" rows="4" style={{ resize: 'none', fontFamily: 'var(--font-sans)' }}
          placeholder="Cuéntanos qué sucede, con la mayor claridad posible…" />
      </div>
      <Btn variant="primary" size="lg" block pill icon="send" onClick={() => setStep('ok')} style={{ marginTop: 6 }}>
        Radicar PQR
      </Btn>
    </React.Fragment>
  );
}

function DocsSheetContent({ onClose }) {
  const docs = [
    { t: 'Reglamento de propiedad horizontal', s: 'PDF · 2.1 MB', i: 'file-text' },
    { t: 'Acta de asamblea 2025', s: 'PDF · 840 KB', i: 'file-check-2' },
    { t: 'Presupuesto 2026', s: 'PDF · 1.3 MB', i: 'file-spreadsheet' },
    { t: 'Manual de convivencia', s: 'PDF · 560 KB', i: 'book-open' },
  ];
  return (
    <React.Fragment>
      <h2>Documentos</h2>
      <p className="lead">Documentos oficiales de {PATIO_DATA.conjunto}.</p>
      <div className="pa-list">
        {docs.map((doc) => (
          <Row key={doc.t} icon={doc.i} tone="info" title={doc.t} sub={doc.s}
            chevron={false} right={<Icon name="download" size={18} style={{ color: 'var(--ink-3)' }} />} />
        ))}
      </div>
      <Btn variant="secondary" block pill onClick={onClose} style={{ marginTop: 16 }}>Cerrar</Btn>
    </React.Fragment>
  );
}

/* ====================== PORTERÍA (residente) ====================== */
function PorteriaScreen({ go, openSheet }) {
  const d = PATIO_DATA;
  return (
    <React.Fragment>
      <Header title="Portería" onBack={() => go('home')} />
      <div className="pa-main pa-fade">
        <Btn variant="primary" size="lg" block pill icon="qr-code" onClick={() => openSheet('visita')} style={{ marginBottom: 18 }}>
          Generar pase de visita
        </Btn>
        <Sec title="Pases activos" />
        <div className="pa-list">
          {d.pases.map((p) => (
            <div className="pa-row" key={p.id} onClick={() => openSheet('pase', p)}>
              <div className="ic"><Icon name="qr-code" size={21} /></div>
              <div className="bd"><div className="ttl">{p.nombre}</div><div className="sb">{p.cuando}</div></div>
              <Badge status="aldia">Activo</Badge>
            </div>
          ))}
        </div>
        <Sec title="Paquetería" />
        <div className="pa-list">
          {d.paquetes.map((p) => (
            <Row key={p.id} icon={p.estado === 'pendiente' ? 'package' : 'package-check'} tone={p.estado === 'pendiente' ? 'amber' : ''}
              title={p.desc} sub={p.det} chevron={false}
              badge={<Badge status={p.estado === 'pendiente' ? 'porvencer' : 'resuelto'}>{p.estado === 'pendiente' ? 'En portería' : 'Entregado'}</Badge>} />
          ))}
        </div>
      </div>
    </React.Fragment>
  );
}

function PaseSheetContent({ pase, onClose }) {
  if (!pase) return null;
  return (
    <React.Fragment>
      <h2>Pase de visita</h2>
      <p className="lead">Muéstralo en portería. El vigilante lo escanea al ingresar.</p>
      <div className="qrbox" style={{ margin: '4px auto 16px', width: 'fit-content' }}><QR value={'PATIO-' + pase.id + '-' + pase.nombre} size={150} /></div>
      <div className="pa-kv"><span className="k">Visitante</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{pase.nombre}</span></div>
      <div className="pa-kv"><span className="k">Documento</span><span className="v">{pase.doc}</span></div>
      <div className="pa-kv"><span className="k">Vigencia</span><span className="v" style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{pase.cuando}</span></div>
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <Btn variant="secondary" pill block icon="share-2">Compartir</Btn>
        <Btn variant="clay" pill block icon="ban" onClick={onClose}>Invalidar</Btn>
      </div>
    </React.Fragment>
  );
}

/* ====================== ASAMBLEAS (residente) ====================== */
function AsambleasScreen({ go }) {
  const a = PATIO_DATA.asamblea;
  const [confirm, setConfirm] = useState(false);
  const [choice, setChoice] = useState(null);
  const [voted, setVoted] = useState(false);
  const base = a.votacion.opciones;
  const results = base.map((o, i) => ({ ...o, v: o.v + (voted && choice === i ? 1 : 0) }));
  const total = results.reduce((s, o) => s + o.v, 0);
  return (
    <React.Fragment>
      <Header title="Asamblea" onBack={() => go('home')} />
      <div className="pa-main pa-fade">
        <div className="pa-card" style={{ marginBottom: 16 }}>
          <div className="t-micro" style={{ marginBottom: 6, color: 'var(--info)' }}>{a.estado}</div>
          <div className="t-h3" style={{ marginBottom: 10 }}>{a.titulo}</div>
          <div className="sb" style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--ink-2)', fontSize: 13, marginBottom: 4 }}><Icon name="calendar" size={15} />{a.fecha}</div>
          <div className="sb" style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--ink-2)', fontSize: 13 }}><Icon name="map-pin" size={15} />{a.lugar}</div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <Btn variant={confirm ? 'secondary' : 'primary'} pill block icon={confirm ? 'check' : 'calendar-check'} onClick={() => setConfirm(true)}>
              {confirm ? 'Asistencia confirmada' : 'Confirmar asistencia'}
            </Btn>
            <Btn variant="secondary" pill icon="user-check">Dar poder</Btn>
          </div>
        </div>

        <Sec title="Quórum en tiempo real" />
        <div className="pa-quorum">
          <div className="ring" style={{ background: `conic-gradient(var(--green) ${a.quorum}%, var(--surface-3) 0)` }}>
            <span style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a.quorum}%</span>
          </div>
          <div className="qd">
            <div className="qt">Quórum {a.quorum}% por coeficiente</div>
            <div className="qs">Se requiere el 51% para deliberar y decidir (Ley 675).</div>
          </div>
        </div>

        <Sec title="Orden del día" />
        <div className="pa-card" style={{ padding: '6px 18px' }}>
          {a.orden.map((o, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '11px 0', borderBottom: i < a.orden.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flex: 'none' }}>{i + 1}</span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{o}</span>
            </div>
          ))}
        </div>

        <Sec title="Votación abierta" />
        <div className="pa-card">
          <div className="t-title" style={{ marginBottom: 4 }}>{a.votacion.pregunta}</div>
          <div className="sb" style={{ color: 'var(--warning)', fontSize: 12.5, fontWeight: 600, marginBottom: 14 }}>⏱ {a.votacion.cierre}</div>
          {!voted ? (
            <React.Fragment>
              <div className="pa-poll">
                {base.map((o, i) => (
                  <div key={o.k} className={`pa-vote ${choice === i ? 'on' : ''}`} onClick={() => setChoice(i)}>
                    <div className="rd" />{o.k}
                  </div>
                ))}
              </div>
              <Btn variant="primary" block pill icon="vote" onClick={() => choice !== null && setVoted(true)}
                style={{ marginTop: 6, opacity: choice === null ? 0.5 : 1 }}>Emitir mi voto</Btn>
            </React.Fragment>
          ) : (
            <React.Fragment>
              {results.map((o, i) => (
                <div key={o.k} className={`pa-result ${i === 1 ? 'b' : i === 2 ? 'c' : ''}`}>
                  <div className="rl"><span>{o.k}{choice === i ? ' · tu voto' : ''}</span><span>{Math.round((o.v / total) * 100)}%</span></div>
                  <div className="rt"><div className="rf" style={{ width: `${(o.v / total) * 100}%` }} /></div>
                </div>
              ))}
              <div className="sb" style={{ textAlign: 'center', color: 'var(--income)', fontWeight: 600, marginTop: 12 }}>✓ Tu voto quedó registrado</div>
            </React.Fragment>
          )}
        </div>
      </div>
    </React.Fragment>
  );
}

Object.assign(window, {
  CuotasScreen, PagoSheetContent, ReservasScreen, ReservaSheetContent,
  AvisosScreen, VisitaSheetContent, PqrSheetContent, DocsSheetContent,
  PorteriaScreen, PaseSheetContent, AsambleasScreen,
});
