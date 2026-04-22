import React, { useState, useEffect } from 'react';
import axios from 'axios';

// ─── API Base ────────────────────────────────────────────────────────────────
const API = 'http://localhost:8080/api/resources';

// ─── Design Tokens ───────────────────────────────────────────────────────────
const T = {
  bg:         '#060d1a',
  surface:    '#0b1628',
  surfaceAlt: '#0f1e35',
  border:     'rgba(148,195,255,0.08)',
  accent:     '#4fa3e8',
  accentGlow: 'rgba(79,163,232,0.15)',
  accentDim:  'rgba(79,163,232,0.5)',
  gold:       '#e8b84f',
  goldGlow:   'rgba(232,184,79,0.12)',
  goldDim:    'rgba(232,184,79,0.5)',
  success:    '#4fe8a3',
  successGlow:'rgba(79,232,163,0.12)',
  danger:     '#e84f4f',
  dangerGlow: 'rgba(232,79,79,0.12)',
  dangerDim:  'rgba(232,79,79,0.5)',
  text:       '#e8f1ff',
  textMid:    '#8ba8cc',
  textDim:    '#4a6180',
  mono:       `'JetBrains Mono', 'Fira Code', 'Courier New', monospace`,
  sans:       `'Inter', system-ui, sans-serif`,
};

// ─── Fonts + Styles ──────────────────────────────────────────────────────────
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap';
document.head.appendChild(fontLink);

const styleTag = document.createElement('style');
styleTag.textContent = `
  * { box-sizing: border-box; }
  @keyframes fadeUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
  @keyframes scanline{ 0%,100%{opacity:.03} 50%{opacity:.07} }
  @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.4} }
  @keyframes rowIn   { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:none} }
  .cam-row { animation: rowIn 0.3s ease both; }
  .cam-row:hover td { background: rgba(79,163,232,0.03); }
  input:focus, select:focus {
    outline: none !important;
    border-color: rgba(79,163,232,0.5) !important;
    box-shadow: 0 0 0 3px rgba(79,163,232,0.08) !important;
  }
  .cam-btn:hover  { background: rgba(79,163,232,0.12) !important; border-color: rgba(79,163,232,0.6) !important; color: #7fc4f5 !important; }
  .cam-btn:active { transform: scale(0.98); }
  .del-btn:hover  { background: rgba(232,79,79,0.15)  !important; border-color: rgba(232,79,79,0.6)  !important; color: #f07070 !important; }
  .edit-btn:hover { background: rgba(232,184,79,0.15) !important; border-color: rgba(232,184,79,0.6) !important; color: #f0c870 !important; }
  .save-btn:hover { background: rgba(79,232,163,0.15) !important; border-color: rgba(79,232,163,0.6) !important; color: #70f0b0 !important; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #1a3050; border-radius: 2px; }
`;
document.head.appendChild(styleTag);

// ─── Shared UI Components ────────────────────────────────────────────────────
const Mono = ({ children, style }) => (
  <span style={{ fontFamily: T.mono, ...style }}>{children}</span>
);

const Label = ({ children }) => (
  <span style={{ fontFamily: T.mono, fontSize: '10px', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: T.textDim }}>
    {children}
  </span>
);

const Field = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <Label>{label}</Label>
    {children}
  </div>
);

const Inp = ({ style, ...props }) => (
  <input {...props} style={{
    fontFamily: T.sans, fontSize: '13px', color: T.text,
    background: T.bg, border: `1px solid ${T.border}`,
    borderRadius: '8px', padding: '10px 14px',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    width: '100%', ...style,
  }} />
);

const Sel = ({ children, style, ...props }) => (
  <select {...props} style={{
    fontFamily: T.sans, fontSize: '13px', color: T.text,
    background: T.bg, border: `1px solid ${T.border}`,
    borderRadius: '8px', padding: '10px 14px',
    width: '100%', cursor: 'pointer',
    transition: 'border-color 0.2s, box-shadow 0.2s', ...style,
  }}>
    {children}
  </select>
);

const Btn = ({ className = 'cam-btn', color = T.accent, glow, dim, style, ...props }) => (
  <button className={className} {...props} style={{
    fontFamily: T.mono, fontSize: '11px', fontWeight: 500,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    color, background: glow || T.accentGlow,
    border: `1px solid ${dim || T.accentDim}`,
    borderRadius: '8px', padding: '8px 14px',
    cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
    ...style,
  }} />
);

const StatusBadge = ({ status }) => {
  const ok = status === 'ACTIVE';
  return (
    <span style={{
      fontFamily: T.mono, fontSize: '10px', fontWeight: 500,
      letterSpacing: '0.1em', textTransform: 'uppercase',
      padding: '4px 10px', borderRadius: '4px',
      background: ok ? T.successGlow : T.dangerGlow,
      color: ok ? T.success : T.danger,
      border: `1px solid ${ok ? 'rgba(79,232,163,0.2)' : 'rgba(232,79,79,0.2)'}`,
      display: 'inline-flex', alignItems: 'center', gap: '5px',
    }}>
      <span style={{
        width: '5px', height: '5px', borderRadius: '50%',
        background: ok ? T.success : T.danger, display: 'inline-block',
        animation: ok ? 'pulse 2s ease infinite' : 'none',
      }} />
      {status}
    </span>
  );
};

const StatPill = ({ value, label, color = T.accent }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: '4px', padding: '14px 20px',
    background: T.surfaceAlt, border: `1px solid ${T.border}`,
    borderRadius: '10px', minWidth: '90px',
  }}>
    <span style={{ fontFamily: T.mono, fontSize: '22px', fontWeight: 500, color }}>{value}</span>
    <Label>{label}</Label>
  </div>
);

// ─── Inline Edit Row (PUT) ────────────────────────────────────────────────────
const EditRow = ({ res, onSave, onCancel }) => {
  const [data, setData] = useState({ ...res });
  const set = (k, v) => setData(d => ({ ...d, [k]: v }));
  const cell = { padding: '10px 12px', background: 'rgba(79,163,232,0.04)' };
  const inp  = { padding: '7px 10px', fontSize: '12px' };

  return (
    <tr style={{ borderBottom: `1px solid ${T.border}` }}>
      <td style={cell}><Inp style={inp} value={data.name}     onChange={e => set('name', e.target.value)} /></td>
      <td style={cell}>
        <Sel style={{ padding: '7px 10px', fontSize: '12px' }} value={data.type} onChange={e => set('type', e.target.value)}>
           <option value="Device">Device</option>
           <option value="Furniture">Furniture</option>
           <option value="Hall">Hall</option>
        </Sel>
      </td>
      <td style={cell}><Inp style={inp} type="number" value={data.capacity} onChange={e => set('capacity', e.target.value)} /></td>
      <td style={cell}><Inp style={inp} value={data.location} onChange={e => set('location', e.target.value)} /></td>
      <td style={cell}>
        <Sel style={{ padding: '7px 10px', fontSize: '12px' }} value={data.status} onChange={e => set('status', e.target.value)}>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </Sel>
      </td>
      <td style={{ ...cell, whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <Btn className="save-btn" color={T.success} glow={T.successGlow} dim="rgba(79,232,163,0.5)" onClick={() => onSave(data)}>Save</Btn>
          <Btn className="cam-btn"  color={T.textDim} glow="transparent"   dim={T.border}             onClick={onCancel}>✕</Btn>
        </div>
      </td>
    </tr>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const FacilitiesCatalogue = () => {
  const [resources,    setResources]    = useState([]);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [formVisible,  setFormVisible]  = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId,    setEditingId]    = useState(null);
  const [toast,        setToast]        = useState(null);
  
  // Updated initial state with default type
  const [formData, setFormData] = useState({
    name: '', type: 'Device', capacity: '', location: '', status: 'ACTIVE',
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchResources = async () => {
    try {
      const res = await axios.get(API);
      setResources(res.data);
    } catch {
      setResources([
        { id: '1', name: 'Newton Lab',       type: 'Hall',           capacity: 40,  location: 'Block A, L2',      status: 'ACTIVE'   },
        { id: '2', name: 'MacBook M3',       type: 'Device',         capacity: 1,   location: 'IT Lab 01',        status: 'ACTIVE'   },
        { id: '3', name: 'Ergo Chair',       type: 'Furniture',      capacity: 1,   location: 'Staff Room',       status: 'ACTIVE'   },
      ]);
    }
  };

  useEffect(() => { fetchResources(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post(API, { ...formData, capacity: parseInt(formData.capacity) });
      await fetchResources();
      setFormData({ name: '', type: 'Device', capacity: '', location: '', status: 'ACTIVE' });
      setFormVisible(false);
      showToast('Asset registered successfully.');
    } catch {
      showToast('POST failed — check Spring Boot.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (updated) => {
    try {
      await axios.put(`${API}/${updated.id}`, { ...updated, capacity: parseInt(updated.capacity) });
      await fetchResources();
      setEditingId(null);
      showToast('Asset updated successfully.');
    } catch {
      showToast('PUT failed — check Spring Boot.', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/${id}`);
      setResources(r => r.filter(x => x.id !== id));
      showToast(`"${name}" removed.`);
    } catch {
      showToast('DELETE failed — check Spring Boot.', 'error');
    }
  };

  const filtered = resources.filter(r => {
    const q = searchTerm.toLowerCase();
    return !q ||
      r.name.toLowerCase().includes(q) ||
      r.type.toLowerCase().includes(q) ||
      r.location.toLowerCase().includes(q);
  });

  const activeCount = resources.filter(r => r.status === 'ACTIVE').length;
  const totalCap    = resources.reduce((s, r) => s + (parseInt(r.capacity) || 0), 0);
  const typeCount   = new Set(resources.map(r => r.type)).size;

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: T.sans, color: T.text, padding: '40px 48px', position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: `linear-gradient(rgba(79,163,232,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(79,163,232,0.025) 1px,transparent 1px)`,
        backgroundSize: '60px 60px' }} />
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        animation: 'scanline 3s ease infinite',
        background: 'linear-gradient(transparent 50%,rgba(79,163,232,0.03) 50%)',
        backgroundSize: '100% 4px' }} />

      {toast && (
        <div style={{
          position: 'fixed', bottom: '28px', right: '28px', zIndex: 999,
          fontFamily: T.mono, fontSize: '12px', padding: '12px 20px',
          borderRadius: '8px', animation: 'fadeUp 0.3s ease both',
          background: toast.type === 'error' ? T.dangerGlow  : T.successGlow,
          color:       toast.type === 'error' ? T.danger      : T.success,
          border: `1px solid ${toast.type === 'error' ? 'rgba(232,79,79,0.3)' : 'rgba(79,232,163,0.3)'}`,
        }}>{toast.msg}</div>
      )}

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1280px', margin: '0 auto' }}>

        <div style={{ animation: 'fadeUp 0.5s ease both', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{ width: '8px', height: '28px', background: T.accent, borderRadius: '2px', boxShadow: `0 0 12px ${T.accentDim}` }} />
                <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 600, letterSpacing: '-0.01em', color: T.text }}>
                  Campus Asset Management
                </h1>
              </div>
              <Mono style={{ fontSize: '12px', color: T.textDim, letterSpacing: '0.06em' }}>
                 SMART CAMPUS
              </Mono>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <StatPill value={resources.length}          label="Total Assets" color={T.accent}  />
              <StatPill value={activeCount}               label="Status"       color={T.success} />
              <StatPill value={typeCount}                 label="Categories"   color={T.gold}    />
              
            </div>
          </div>
          <div style={{ marginTop: '20px', height: '1px', background: `linear-gradient(90deg,${T.accent} 0%,transparent 60%)`, opacity: 0.3 }} />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', animation: 'fadeUp 0.5s 0.1s ease both' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
            <svg style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }}
              width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={T.accent} strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <Inp placeholder="Search by name, category, location…"
              style={{ paddingLeft: '36px' }}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <Btn onClick={() => setFormVisible(v => !v)}
            color={formVisible ? T.gold : T.accent}
            glow={formVisible ? T.goldGlow : T.accentGlow}
            dim={formVisible ? T.goldDim  : T.accentDim}
            style={{ padding: '10px 20px' }}>
            {formVisible ? '✕  Cancel' : '+  Register Asset'}
          </Btn>
        </div>

        {formVisible && (
          <div style={{
            marginBottom: '24px', padding: '24px',
            background: T.surface, border: `1px solid ${T.border}`,
            borderRadius: '14px', boxShadow: `inset 0 1px 0 rgba(148,195,255,0.06)`,
            animation: 'fadeUp 0.25s ease both',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '3px', height: '16px', background: T.gold, borderRadius: '2px' }} />
              <Mono style={{ fontSize: '11px', color: T.gold, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Register New Asset
              </Mono>
            </div>
            
            <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 0.8fr 1.2fr 1fr 1fr', gap: '16px', alignItems: 'flex-end' }}>
              <Field label="Asset Name">
                <Inp placeholder="e.g. Newton Lab" value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })} required />
              </Field>
              
              {/* Updated Selection with your 3 types */}
              <Field label="Category">
                <Sel value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                  <option value="Device">Device</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Hall">Hall</option>
                </Sel>
              </Field>
              
              {/* Conditional Label Logic */}
              <Field label={formData.type === 'Hall' ? "Capacity (pax)" : "Count (units)"}>
                <Inp type="number" placeholder="0" value={formData.capacity}
                  onChange={e => setFormData({ ...formData, capacity: e.target.value })} required />
              </Field>

              <Field label="Location">
                <Inp placeholder="Block B" value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })} required />
              </Field>
              <Field label="Status">
                <Sel value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </Sel>
              </Field>
              <Btn type="submit" disabled={isSubmitting}
                style={{ padding: '10px 16px', width: '100%', opacity: isSubmitting ? 0.5 : 1 }}>
                {isSubmitting ? '...' : 'Deploy'}
              </Btn>
            </form>
          </div>
        )}

        <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: '14px', overflow: 'hidden', animation: 'fadeUp 0.5s 0.15s ease both' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '760px' }}>
              <thead>
                <tr>
                  {['Asset Name', 'Category', 'Capacity/Count', 'Location', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{
                      padding: '13px 16px', textAlign: 'left',
                      fontFamily: T.mono, fontSize: '10px', fontWeight: 500,
                      letterSpacing: '0.12em', textTransform: 'uppercase',
                      color: T.textDim, borderBottom: `1px solid ${T.border}`,
                      background: 'rgba(11,22,40,0.6)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((res, i) =>
                  editingId === res.id ? (
                    <EditRow key={res.id} res={res} onSave={handleUpdate} onCancel={() => setEditingId(null)} />
                  ) : (
                    <tr key={res.id} className="cam-row" style={{ borderBottom: `1px solid ${T.border}`, transition: 'background 0.2s', animationDelay: `${i * 0.04}s` }}>
                      <td style={{ padding: '15px 16px' }}><span style={{ fontSize: '14px', fontWeight: 500, color: T.text }}>{res.name}</span></td>
                      <td style={{ padding: '15px 16px' }}><span style={{ fontSize: '12px', color: T.accent, fontFamily: T.mono, background: T.accentGlow, padding: '3px 8px', borderRadius: '4px' }}>{res.type}</span></td>
                      <td style={{ padding: '15px 16px' }}>
                        <Mono style={{ fontSize: '13px', color: T.textMid }}>
                           {res.capacity} {res.type === 'Hall' ? 'pax' : 'units'}
                        </Mono>
                      </td>
                      <td style={{ padding: '15px 16px' }}><span style={{ fontSize: '13px', color: T.textMid }}>{res.location}</span></td>
                      <td style={{ padding: '15px 16px' }}><StatusBadge status={res.status} /></td>
                      <td style={{ padding: '15px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <Btn className="edit-btn" color={T.gold} glow={T.goldGlow} dim={T.goldDim} onClick={() => setEditingId(res.id)}>Edit</Btn>
                          <Btn className="del-btn" color={T.danger} glow={T.dangerGlow} dim={T.dangerDim} onClick={() => handleDelete(res.id, res.name)}>Delete</Btn>
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.4 }}>
          <Mono style={{ fontSize: '10px', color: T.textDim }}>SMART CAMPUS v1.0</Mono>
          <Mono style={{ fontSize: '10px', color: T.textDim }}>{new Date().toLocaleDateString()}</Mono>
        </div>

      </div>
    </div>
  );
};

export default FacilitiesCatalogue;