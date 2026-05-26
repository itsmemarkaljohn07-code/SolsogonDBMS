import { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  FileText, Plus, Search, X, ChevronDown, Eye,
  Clock, XCircle, Download, RefreshCw,
  AlertCircle, Trash2, Printer
} from 'lucide-react';
import api from '../utils/api';

// ── Prisma enum DocumentType ───────────────────────────────
const DOC_TYPES = [
  { value: 'BARANGAY_CERTIFICATE',     label: 'Barangay Certificate' },
  { value: 'CERTIFICATE_OF_INDIGENCY', label: 'Certificate of Indigency' },
  { value: 'BARANGAY_CLEARANCE',       label: 'Barangay Clearance' },
  { value: 'RESIDENCY_CERTIFICATE',    label: 'Residency Certificate' },
  { value: 'BUSINESS_CLEARANCE',       label: 'Business Clearance' },
];

// ── Prisma enum RequestStatus ──────────────────────────────
const STATUS_CONFIG = {
  PENDING:   { label: 'Pending',   color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  icon: Clock },
  RELEASED:  { label: 'Released',  color: '#6366f1', bg: 'rgba(99,102,241,0.12)', icon: Download },
  CANCELLED: { label: 'Cancelled', color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   icon: XCircle },
};

const EMPTY_FORM = { residentId: '', documentType: '', purpose: '', remarks: '' };

// ── Ordinal helper ─────────────────────────────────────────
function ordinal(n) {
  const s = ['th','st','nd','rd'], v = n % 100;
  return n + (s[(v-20)%10] || s[v] || s[0]);
}

// ── Build printable HTML from /documents/generate data ─────
function buildPrintHTML(data) {
  const { resident, punongBarangay, documentType, dateGenerated } = data;
  const date    = new Date(dateGenerated);
  const dateStr = date.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });

  const titles = {
    BARANGAY_CERTIFICATE:     'BARANGAY CERTIFICATE',
    CERTIFICATE_OF_INDIGENCY: 'CERTIFICATE OF INDIGENCY',
    BARANGAY_CLEARANCE:       'BARANGAY CLEARANCE',
    RESIDENCY_CERTIFICATE:    'CERTIFICATE OF RESIDENCY',
    BUSINESS_CLEARANCE:       'BUSINESS CLEARANCE',
  };

  const civil = resident.civilStatus?.toLowerCase() || '';
  const purok = resident.purok;
  const addr  = resident.address;
  const name  = resident.fullName;
  const age   = resident.age;

  const bodies = {
    BARANGAY_CERTIFICATE: `This is to certify that <strong>${name}</strong>, ${age} years old,
      ${civil}, Filipino citizen, is a bonafide resident of Purok ${purok}, ${addr},
      Barangay Solsogon, and is personally known to this office.`,

    CERTIFICATE_OF_INDIGENCY: `This is to certify that <strong>${name}</strong>, ${age} years old,
      a resident of Purok ${purok}, ${addr}, Barangay Solsogon, belongs to an indigent family
      and is not financially capable of meeting their basic needs.`,

    BARANGAY_CLEARANCE: `This is to certify that <strong>${name}</strong>, ${age} years old,
      ${civil}, a resident of Purok ${purok}, ${addr}, Barangay Solsogon, is a person of
      good moral character and has no derogatory record on file in this office.`,

    RESIDENCY_CERTIFICATE: `This is to certify that <strong>${name}</strong>, ${age} years old,
      ${civil}, is a bonafide resident of Purok ${purok}, ${addr}, Barangay Solsogon,
      for the past years up to the present.`,

    BUSINESS_CLEARANCE: `This is to certify that <strong>${name}</strong>, of legal age, a resident
      of Purok ${purok}, ${addr}, Barangay Solsogon, has been granted clearance to operate a
      business within the jurisdiction of this Barangay.`,
  };

  const body  = bodies[documentType] || bodies.BARANGAY_CERTIFICATE;
  const pbName = punongBarangay?.fullName || '______________________';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>${titles[documentType] || 'Barangay Document'}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Times New Roman',Times,serif;font-size:13pt;color:#000;background:#fff}
    .page{width:8.5in;min-height:11in;margin:0 auto;padding:.75in 1in}
    .header{display:flex;align-items:center;gap:18px;border-bottom:3px double #000;padding-bottom:14px;margin-bottom:22px}
    .seal{width:76px;height:76px;border:2px solid #000;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9pt;text-align:center;flex-shrink:0;color:#555}
    .header-text{flex:1;text-align:center}
    .header-text .republic{font-size:10pt}
    .header-text .province{font-size:10pt;font-weight:bold}
    .header-text .barangay{font-size:17pt;font-weight:bold;text-transform:uppercase;letter-spacing:1px}
    .header-text .municipality{font-size:10pt}
    .header-text .office{font-size:9pt;font-style:italic;margin-top:2px}
    .doc-title-wrap{text-align:center;margin:30px 0 26px}
    .doc-title{font-size:16pt;font-weight:bold;text-transform:uppercase;letter-spacing:2px;display:inline-block;border-bottom:2.5px solid #000;padding-bottom:5px}
    .greeting{margin-bottom:18px;font-size:13pt}
    .body-text{line-height:2.2;text-align:justify;text-indent:48px;margin-bottom:16px}
    .closing-text{line-height:2;text-align:justify;text-indent:48px;margin-top:4px}
    .sig-block{margin-top:52px;display:flex;justify-content:flex-end}
    .sig-inner{text-align:center;min-width:240px}
    .sig-line{border-top:1.5px solid #000;padding-top:6px;margin-top:52px;font-weight:bold;font-size:13pt;text-transform:uppercase}
    .sig-title{font-size:10.5pt;font-style:italic;margin-top:3px}
    .doc-control{display:flex;justify-content:space-between;margin-top:64px;border-top:1px solid #ccc;padding-top:10px;font-size:8.5pt;color:#666}
    .footer-note{text-align:center;margin-top:10px;font-size:8pt;color:#888;font-style:italic}
    @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.page{margin:0;padding:.75in 1in}}
  </style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="seal">BRGY<br/>SEAL</div>
    <div class="header-text">
      <div class="republic">Republic of the Philippines</div>
      <div class="province">Province of Sorsogon</div>
      <div class="barangay">Barangay Solsogon</div>
      <div class="municipality">Municipality of Barcelona, Sorsogon</div>
      <div class="office">Office of the Punong Barangay</div>
    </div>
    <div class="seal">LGU<br/>LOGO</div>
  </div>

  <div class="doc-title-wrap">
    <div class="doc-title">${titles[documentType] || 'BARANGAY DOCUMENT'}</div>
  </div>

  <p class="greeting">To Whom It May Concern:</p>

  <p class="body-text">${body}
    <br/><br/>
    This certification is issued upon the request of the above-named person for whatever
    legal purpose it may serve.
  </p>

  <p class="closing-text">
    Issued this <strong>${ordinal(date.getDate())}</strong> day of
    <strong>${date.toLocaleDateString('en-PH',{month:'long'})}, ${date.getFullYear()}</strong>
    at Barangay Solsogon, Barcelona, Sorsogon, Philippines.
  </p>

  <div class="sig-block">
    <div class="sig-inner">
      <div class="sig-line">${pbName}</div>
      <div class="sig-title">Punong Barangay</div>
    </div>
  </div>

  <div class="doc-control">
    <span>Date Issued: ${dateStr}</span>
    <span>Barangay Solsogon — Official Document</span>
  </div>
  <div class="footer-note">This document is valid for one (1) year from the date of issue unless revoked.</div>
</div>
<script>window.onload=()=>{window.print();}</script>
</body>
</html>`;
}

// ══════════════════════════════════════════════════════════
export default function DocumentsPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [requests, setRequests]         = useState([]);
  const [total, setTotal]               = useState(0);
  const [page, setPage]                 = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType]     = useState('');
  const [showModal, setShowModal]       = useState(false);
  const [viewRequest, setViewRequest]   = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [residents, setResidents]       = useState([]);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [formLoading, setFormLoading]   = useState(false);
  const [formError, setFormError]       = useState('');
  const [printLoading, setPrintLoading] = useState(false);
  const [stats, setStats]               = useState({ total:0, pending:0, released:0, cancelled:0 });

  // ── Theme tokens ─────────────────────────────────────────
  const bg          = isDark ? '#0f172a' : '#f1f5f9';
  const cardBg      = isDark ? '#1e293b' : '#ffffff';
  const border      = isDark ? '#334155' : '#e2e8f0';
  const text        = isDark ? '#f1f5f9' : '#1e293b';
  const muted       = isDark ? '#94a3b8' : '#64748b';
  const inputBg     = isDark ? '#0f172a' : '#f8fafc';
  const cardShadow  = isDark ? '0 1px 4px rgba(0,0,0,0.4)' : '0 1px 3px rgba(15,23,42,0.07)';
  const modalShadow = isDark ? '0 20px 48px rgba(0,0,0,0.6)' : '0 20px 48px rgba(15,23,42,0.15)';

  // ── Fetch ─────────────────────────────────────────────────
  const fetchRequests = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: pg, limit: 10 });
      if (search)       params.append('search', search);
      if (filterStatus) params.append('status', filterStatus);
      if (filterType)   params.append('documentType', filterType);

      const [res, allRes] = await Promise.all([
        api.get(`/documents?${params}`),
        api.get('/documents?limit=1000'),
      ]);

      setRequests(res.data.requests || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);

      const all = allRes.data.requests || [];
      setStats({
        total:     allRes.data.total || 0,
        pending:   all.filter(r => r.status === 'PENDING').length,
        released:  all.filter(r => r.status === 'RELEASED').length,
        cancelled: all.filter(r => r.status === 'CANCELLED').length,
      });
    } catch { setRequests([]); }
    finally  { setLoading(false); }
  }, [search, filterStatus, filterType]);

  useEffect(() => { setPage(1); fetchRequests(1); }, [search, filterStatus, filterType]);
  useEffect(() => { fetchRequests(page); }, [page]);

  useEffect(() => {
    api.get('/residents?limit=1000')
      .then(r => setResidents(r.data.residents || r.data || []))
      .catch(() => {});
  }, []);

  // ── Create ────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.residentId)     return setFormError('Please select a resident.');
    if (!form.documentType)   return setFormError('Please select a document type.');
    if (!form.purpose.trim()) return setFormError('Purpose is required.');
    setFormLoading(true);
    try {
      await api.post('/documents', {
        residentId:   parseInt(form.residentId),
        documentType: form.documentType,
        purpose:      form.purpose.trim(),
        ...(form.remarks.trim() && { remarks: form.remarks.trim() }),
      });
      setShowModal(false);
      setForm(EMPTY_FORM);
      fetchRequests(1); setPage(1);
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to submit request.');
    } finally { setFormLoading(false); }
  };

  // ── Status change ─────────────────────────────────────────
  const handleStatusChange = async (id, status) => {
    try {
      const payload = { status };
      if (status === 'RELEASED') payload.dateReleased = new Date().toISOString();
      await api.put(`/documents/${id}`, payload);
      fetchRequests(page);
      if (viewRequest?.id === id) setViewRequest(prev => ({ ...prev, status }));
    } catch {}
  };

  // ── Delete ────────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      setDeleteTarget(null);
      if (viewRequest?.id === id) setViewRequest(null);
      fetchRequests(page);
    } catch {}
  };

  // ── Print — calls GET /documents/generate ─────────────────
  const handlePrint = async (req) => {
    setPrintLoading(true);
    try {
      const residentId = req.residentId ?? req.resident?.id;
      const res = await api.get('/documents/generate', {
        params: { residentId, documentType: req.documentType },
      });
      const html = buildPrintHTML(res.data);
      const win = window.open('', '_blank', 'width=950,height=750');
      win.document.write(html);
      win.document.close();
    } catch {
      alert('Failed to load document data. Please try again.');
    } finally { setPrintLoading(false); }
  };

  // ── Helpers ───────────────────────────────────────────────
  const fmtDocType  = (v) => DOC_TYPES.find(d => d.value === v)?.label || v;
  const fmtDate     = (d) => d ? new Date(d).toLocaleDateString('en-PH', { month:'short', day:'numeric', year:'numeric' }) : '—';
  const fmtDateTime = (d) => d ? new Date(d).toLocaleString('en-PH', { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';

  const StatusBadge = ({ status }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
    const Icon = cfg.icon;
    return (
      <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:999, fontSize:12, fontWeight:600, color:cfg.color, background:cfg.bg }}>
        <Icon size={12}/> {cfg.label}
      </span>
    );
  };

  const inputStyle = { width:'100%', padding:'10px 14px', borderRadius:10, fontSize:14, background:inputBg, border:`1.5px solid ${border}`, color:text, outline:'none', boxSizing:'border-box', fontFamily:'inherit' };
  const labelStyle = { display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:muted, marginBottom:6 };

  const statCards = [
    { label:'Total Requests', value:stats.total,     color:'#6366f1' },
    { label:'Pending',        value:stats.pending,   color:'#f59e0b' },
    { label:'Released',       value:stats.released,  color:'#10b981' },
    { label:'Cancelled',      value:stats.cancelled, color:'#ef4444' },
  ];

  // ─────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'100vh', background:bg, padding:'32px 32px 48px', color:text }}>

      {/* ── Header ── */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize:28, fontWeight:800, margin:0, color:text }}>Documents</h1>
          <p style={{ margin:'4px 0 0', color:muted, fontSize:14 }}>Barangay Solsogon — Document Request Management</p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={() => fetchRequests(page)} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 16px', borderRadius:10, fontSize:13, fontWeight:600, background:cardBg, border:`1.5px solid ${border}`, color:muted, cursor:'pointer', boxShadow:cardShadow }}>
            <RefreshCw size={14}/> Refresh
          </button>
          <button onClick={() => { setForm(EMPTY_FORM); setFormError(''); setShowModal(true); }} style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, fontSize:13, fontWeight:700, background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'#fff', border:'none', cursor:'pointer', boxShadow:'0 4px 12px rgba(99,102,241,0.3)' }}>
            <Plus size={15}/> New Request
          </button>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background:cardBg, border:`1px solid ${border}`, borderRadius:14, padding:'20px 22px', boxShadow:cardShadow }}>
            <p style={{ margin:0, fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:muted }}>{s.label}</p>
            <p style={{ margin:'8px 0 0', fontSize:32, fontWeight:800, color:s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div style={{ background:cardBg, border:`1px solid ${border}`, borderRadius:14, padding:'14px 18px', marginBottom:18, display:'flex', gap:12, alignItems:'center', flexWrap:'wrap', boxShadow:cardShadow }}>
        <div style={{ position:'relative', flex:'1 1 220px', minWidth:180 }}>
          <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:muted }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by resident name…" style={{ ...inputStyle, paddingLeft:36 }}/>
        </div>
        <div style={{ position:'relative' }}>
          <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{ ...inputStyle, width:'auto', paddingRight:32, appearance:'none', cursor:'pointer' }}>
            <option value="">All Status</option>
            {Object.entries(STATUS_CONFIG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <ChevronDown size={13} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:muted, pointerEvents:'none' }}/>
        </div>
        <div style={{ position:'relative' }}>
          <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{ ...inputStyle, width:'auto', paddingRight:32, appearance:'none', cursor:'pointer' }}>
            <option value="">All Types</option>
            {DOC_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <ChevronDown size={13} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:muted, pointerEvents:'none' }}/>
        </div>
        {(search || filterStatus || filterType) && (
          <button onClick={() => { setSearch(''); setFilterStatus(''); setFilterType(''); }} style={{ display:'flex', alignItems:'center', gap:4, padding:'8px 12px', borderRadius:8, fontSize:12, fontWeight:600, background:'rgba(239,68,68,0.08)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.2)', cursor:'pointer' }}>
            <X size={12}/> Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <div style={{ background:cardBg, border:`1px solid ${border}`, borderRadius:14, overflow:'hidden', boxShadow:cardShadow }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', minWidth:750 }}>
            <thead>
              <tr style={{ borderBottom:`1px solid ${border}` }}>
                {['#','Resident','Purok','Document Type','Purpose','Status','Date','Actions'].map(h => (
                  <th key={h} style={{ padding:'12px 14px', textAlign:'left', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:muted, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding:48, textAlign:'center', color:muted }}>Loading requests…</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:56, textAlign:'center', color:muted }}>
                  <FileText size={32} style={{ display:'block', margin:'0 auto 12px', opacity:0.25 }}/>
                  No document requests found.
                </td></tr>
              ) : requests.map((req, i) => (
                <tr key={req.id}
                  style={{ borderBottom:`1px solid ${border}`, transition:'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = isDark?'rgba(255,255,255,0.03)':'#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding:'12px 14px', fontSize:13, color:muted }}>{(page-1)*10+i+1}</td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ fontSize:14, fontWeight:600, color:text, whiteSpace:'nowrap' }}>{req.resident?.fullName || '—'}</span>
                  </td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:muted, whiteSpace:'nowrap' }}>
                    {req.resident?.purok ? `Purok ${req.resident.purok}` : '—'}
                  </td>
                  <td style={{ padding:'12px 14px' }}>
                    <span style={{ padding:'3px 10px', borderRadius:6, fontSize:12, fontWeight:600, background:isDark?'rgba(99,102,241,0.15)':'#eff6ff', color:'#6366f1', whiteSpace:'nowrap' }}>
                      {fmtDocType(req.documentType)}
                    </span>
                  </td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:muted, maxWidth:140 }}>
                    <span style={{ display:'block', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{req.purpose||'—'}</span>
                  </td>
                  <td style={{ padding:'12px 14px', whiteSpace:'nowrap' }}><StatusBadge status={req.status}/></td>
                  <td style={{ padding:'12px 14px', fontSize:13, color:muted, whiteSpace:'nowrap' }}>{fmtDate(req.dateRequested)}</td>
                  {/* ── Only View + Delete in table — no overflow ── */}
                  <td style={{ padding:'12px 14px' }}>
                    <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                      <button onClick={() => setViewRequest(req)} style={{ padding:'6px 12px', borderRadius:7, fontSize:12, fontWeight:600, background:isDark?'rgba(99,102,241,0.15)':'#eff6ff', color:'#6366f1', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:4, whiteSpace:'nowrap' }}>
                        <Eye size={12}/> View
                      </button>
                      <button onClick={() => setDeleteTarget(req)} style={{ padding:'6px 8px', borderRadius:7, background:'rgba(239,68,68,0.07)', color:'#ef4444', border:'none', cursor:'pointer', display:'flex', alignItems:'center' }}>
                        <Trash2 size={13}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ borderTop:`1px solid ${border}`, padding:'12px 20px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:13, color:muted }}>Showing {(page-1)*10+1}–{Math.min(page*10,total)} of {total}</span>
            <div style={{ display:'flex', gap:6 }}>
              <button disabled={page===1} onClick={() => setPage(p=>p-1)} style={{ padding:'6px 14px', borderRadius:8, fontSize:13, fontWeight:600, background:cardBg, border:`1px solid ${border}`, color:text, cursor:page===1?'not-allowed':'pointer', opacity:page===1?0.4:1 }}>Prev</button>
              <button disabled={page===totalPages} onClick={() => setPage(p=>p+1)} style={{ padding:'6px 14px', borderRadius:8, fontSize:13, fontWeight:600, background:cardBg, border:`1px solid ${border}`, color:text, cursor:page===totalPages?'not-allowed':'pointer', opacity:page===totalPages?0.4:1 }}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════
          NEW REQUEST MODAL
      ════════════════════════════ */}
      {showModal && (
        <div style={{ position:'fixed', inset:0, zIndex:50, background:'rgba(0,0,0,0.45)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}
          onClick={e => { if(e.target===e.currentTarget) setShowModal(false); }}>
          <div style={{ background:cardBg, borderRadius:18, padding:32, width:'100%', maxWidth:520, border:`1px solid ${border}`, boxShadow:modalShadow }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
              <div>
                <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:text }}>New Document Request</h2>
                <p style={{ margin:'3px 0 0', fontSize:13, color:muted }}>Fill in the request details</p>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background:'none', border:'none', cursor:'pointer', color:muted }}><X size={20}/></button>
            </div>

            {formError && (
              <div style={{ marginBottom:16, padding:'10px 14px', borderRadius:10, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', color:'#ef4444', fontSize:13, display:'flex', gap:8, alignItems:'center' }}>
                <AlertCircle size={14}/> {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div>
                <label style={labelStyle}>Resident</label>
                <div style={{ position:'relative' }}>
                  <select value={form.residentId} onChange={e=>setForm({...form,residentId:e.target.value})} required style={{ ...inputStyle, appearance:'none', paddingRight:32, cursor:'pointer' }}>
                    <option value="">Select resident…</option>
                    {residents.map(r => <option key={r.id} value={r.id}>{r.fullName} — Purok {r.purok}</option>)}
                  </select>
                  <ChevronDown size={13} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:muted, pointerEvents:'none' }}/>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Document Type</label>
                <div style={{ position:'relative' }}>
                  <select value={form.documentType} onChange={e=>setForm({...form,documentType:e.target.value})} required style={{ ...inputStyle, appearance:'none', paddingRight:32, cursor:'pointer' }}>
                    <option value="">Select document type…</option>
                    {DOC_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <ChevronDown size={13} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', color:muted, pointerEvents:'none' }}/>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Purpose</label>
                <input value={form.purpose} onChange={e=>setForm({...form,purpose:e.target.value})} placeholder="e.g. Employment, Scholarship, Travel" required style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>Remarks <span style={{ fontWeight:400, textTransform:'none', letterSpacing:0 }}>(optional)</span></label>
                <textarea value={form.remarks} onChange={e=>setForm({...form,remarks:e.target.value})} placeholder="Any additional notes…" rows={3} style={{ ...inputStyle, resize:'vertical' }}/>
              </div>
              <div style={{ display:'flex', gap:10, marginTop:4 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex:1, padding:'11px 0', borderRadius:10, fontSize:14, fontWeight:600, background:'none', border:`1.5px solid ${border}`, color:muted, cursor:'pointer' }}>Cancel</button>
                <button type="submit" disabled={formLoading} style={{ flex:2, padding:'11px 0', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'#fff', border:'none', cursor:formLoading?'not-allowed':'pointer', boxShadow:'0 4px 12px rgba(99,102,241,0.3)', opacity:formLoading?0.7:1 }}>
                  {formLoading ? 'Submitting…' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {
        
      }
      {viewRequest && (
        <div style={{ position:'fixed', inset:0, zIndex:50, background:'rgba(0,0,0,0.45)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}
          onClick={e => { if(e.target===e.currentTarget) setViewRequest(null); }}>
          <div style={{ background:cardBg, borderRadius:18, padding:32, width:'100%', maxWidth:500, border:`1px solid ${border}`, boxShadow:modalShadow }}>

            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
              <div>
                <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:text }}>Request Details</h2>
                <p style={{ margin:'3px 0 0', fontSize:13, color:muted }}>#{viewRequest.id} · {fmtDocType(viewRequest.documentType)}</p>
              </div>
              <button onClick={() => setViewRequest(null)} style={{ background:'none', border:'none', cursor:'pointer', color:muted }}><X size={20}/></button>
            </div>

            {/* Status badge */}
            <div style={{ marginBottom:20 }}><StatusBadge status={viewRequest.status}/></div>

            {/* Info grid — 2 columns */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px 24px', marginBottom:24 }}>
              {[
                { label:'Resident',       value: viewRequest.resident?.fullName },
                { label:'Purok',          value: viewRequest.resident ? `Purok ${viewRequest.resident.purok}` : null },
                { label:'Address',        value: viewRequest.resident?.address },
                { label:'Document Type',  value: fmtDocType(viewRequest.documentType) },
                { label:'Purpose',        value: viewRequest.purpose },
                { label:'Date Requested', value: fmtDateTime(viewRequest.dateRequested) },
                { label:'Date Released',  value: viewRequest.dateReleased ? fmtDateTime(viewRequest.dateReleased) : null },
                { label:'Remarks',        value: viewRequest.remarks },
              ].map(({ label, value }) => value ? (
                <div key={label}>
                  <span style={{ display:'block', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:muted, marginBottom:2 }}>{label}</span>
                  <span style={{ fontSize:14, color:text, fontWeight:500 }}>{value}</span>
                </div>
              ) : null)}
            </div>

            {/* ── Action buttons ── */}
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>

              {/* Print — always visible */}
              <button onClick={() => handlePrint(viewRequest)} disabled={printLoading}
                style={{ width:'100%', padding:'11px 0', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#3b82f6,#6366f1)', color:'#fff', border:'none', cursor:printLoading?'not-allowed':'pointer', boxShadow:'0 4px 12px rgba(99,102,241,0.3)', display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity:printLoading?0.7:1 }}>
                <Printer size={15}/> {printLoading ? 'Preparing document…' : 'Print Document'}
              </button>

              {/* Status actions — only for PENDING */}
              {viewRequest.status === 'PENDING' && (
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={() => handleStatusChange(viewRequest.id,'RELEASED')}
                    style={{ flex:1, padding:'10px 0', borderRadius:10, fontSize:13, fontWeight:700, background:'rgba(16,185,129,0.1)', color:'#10b981', border:'1.5px solid rgba(16,185,129,0.25)', cursor:'pointer' }}>
                    ✓ Mark Released
                  </button>
                  <button onClick={() => handleStatusChange(viewRequest.id,'CANCELLED')}
                    style={{ flex:1, padding:'10px 0', borderRadius:10, fontSize:13, fontWeight:700, background:'rgba(239,68,68,0.08)', color:'#ef4444', border:'1.5px solid rgba(239,68,68,0.2)', cursor:'pointer' }}>
                    ✕ Cancel Request
                  </button>
                </div>
              )}

              <button onClick={() => setViewRequest(null)}
                style={{ width:'100%', padding:'10px 0', borderRadius:10, fontSize:13, fontWeight:600, background:'none', border:`1.5px solid ${border}`, color:muted, cursor:'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {
        
      }
      {deleteTarget && (
        <div style={{ position:'fixed', inset:0, zIndex:60, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}
          onClick={e => { if(e.target===e.currentTarget) setDeleteTarget(null); }}>
          <div style={{ background:cardBg, borderRadius:18, padding:32, width:'100%', maxWidth:400, border:`1px solid ${border}`, boxShadow:modalShadow, textAlign:'center' }}>
            <div style={{ width:52, height:52, borderRadius:'50%', background:'rgba(239,68,68,0.1)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <Trash2 size={22} color="#ef4444"/>
            </div>
            <h3 style={{ margin:'0 0 8px', fontSize:18, fontWeight:800, color:text }}>Delete Request?</h3>
            <p style={{ margin:'0 0 24px', fontSize:14, color:muted }}>
              This will permanently delete the request for <strong style={{ color:text }}>{deleteTarget.resident?.fullName}</strong>. This cannot be undone.
            </p>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setDeleteTarget(null)} style={{ flex:1, padding:'11px 0', borderRadius:10, fontSize:14, fontWeight:600, background:'none', border:`1.5px solid ${border}`, color:muted, cursor:'pointer' }}>Cancel</button>
              <button onClick={() => handleDelete(deleteTarget.id)} style={{ flex:1, padding:'11px 0', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#ef4444,#dc2626)', color:'#fff', border:'none', cursor:'pointer', boxShadow:'0 4px 12px rgba(239,68,68,0.3)' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}