import { useEffect, useState, useCallback, useRef } from 'react';
import { Plus, Search, Filter, Pencil, Trash2, Eye, Camera, Upload, User, Building2, Star } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ConfirmDelete from '../components/ui/ConfirmDelete';
import Pagination from '../components/ui/Pagination';
import { format } from 'date-fns';

const PUROKS = ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'];
const CIVIL_STATUSES = ['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED', 'DIVORCED'];
const SUFFIXES = ['', 'Jr.', 'Sr.', 'II', 'III', 'IV', 'V'];
const FIXED_ADDRESS = 'Barangay Solsogon, Santa Margarita, Samar, Philippines';

const BARANGAY_POSITIONS = [
  'Punong Barangay (Kapitan)',
  'Barangay Kagawad',
  'SK Chairperson',
  'Barangay Secretary',
  'Barangay Treasurer',
  'Barangay Tanod Chief',
  'Barangay Tanod Member',
  'Lupon Member',
  'BPSO (Barangay Peace & Safety Officer)',
  'BCPC Member',
  'BHW (Barangay Health Worker)',
  'Day Care Worker',
];

const SK_POSITIONS = [
  'SK Chairperson',
  'SK Kagawad',
  'SK Secretary',
  'SK Treasurer',
  'SK Auditor',
  'SK Peace & Order Committee Head',
  'SK Education Committee Head',
  'SK Health Committee Head',
  'SK Environment Committee Head',
  'SK Sports Committee Head',
];

const RESIDENT_ROLES = [
  {
    value: 'RESIDENT',
    label: 'Regular Resident',
    description: 'Standard community member',
    icon: User,
    color: 'blue',
    activeClass: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20',
    iconClass: 'text-blue-600 dark:text-blue-400',
    badgeClass: 'badge-blue',
    badgeLabel: 'Resident',
  },
  {
    value: 'BARANGAY_OFFICIAL',
    label: 'Barangay Official',
    description: 'Elected or appointed official',
    icon: Building2,
    color: 'amber',
    activeClass: 'border-amber-500 bg-amber-50 dark:bg-amber-900/20',
    iconClass: 'text-amber-600 dark:text-amber-400',
    badgeClass: 'badge-yellow',
    badgeLabel: 'Brgy. Official',
  },
  {
    value: 'SK_MEMBER',
    label: 'SK Member',
    description: 'Sangguniang Kabataan',
    icon: Star,
    color: 'green',
    activeClass: 'border-green-500 bg-green-50 dark:bg-green-900/20',
    iconClass: 'text-green-600 dark:text-green-400',
    badgeClass: 'badge-green',
    badgeLabel: 'SK Member',
  },
];

const emptyForm = {
  firstName: '', middleName: '', lastName: '', suffix: '',
  address: FIXED_ADDRESS, purok: '', age: '', sex: 'MALE',
  civilStatus: 'SINGLE', occupation: '', contactNumber: '',
  isVoter: false, isPWD: false, isSeniorCitizen: false,
  dateOfBirth: '', householdId: '', photoUrl: '',
  residentRole: 'RESIDENT',
  barangayPosition: '',
  skPosition: '',
  termStart: '',
  termEnd: '',
  committeeAssignment: '',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

const statusBadge = (val, trueLabel = 'Yes', falseLabel = 'No') =>
  val
    ? <span className="badge badge-green">{trueLabel}</span>
    : <span className="badge badge-gray">{falseLabel}</span>;

const CheckIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

// ✅ FIX: Validates that official roles have all required position fields filled
const validateOfficialForm = (form) => {
  const officialRoles = {
    BARANGAY_OFFICIAL: { positionKey: 'barangayPosition', label: 'Barangay' },
    SK_MEMBER:         { positionKey: 'skPosition',       label: 'SK'       },
  };

  const role = officialRoles[form.residentRole];
  if (!role) return null; // Regular resident — no extra validation needed

  if (!form[role.positionKey]) return `Please select a ${role.label} position.`;
  if (!form.termStart)         return 'Please enter a term start date.';
  if (!form.termEnd)           return 'Please enter a term end date.';
  if (form.termStart > form.termEnd) return 'Term start must be before term end.';

  return null; // all good
};

// ─── Sub-components ─────────────────────────────────────────────────────────

const Avatar = ({ name, photoUrl, size = 'sm', sex }) => {
  const initials = name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '?';
  const bgColor = sex === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-500';
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-12 h-12 text-base', lg: 'w-16 h-16 text-xl' };
  const imgSrc = photoUrl
    ? photoUrl.startsWith('/uploads/') ? `http://localhost:5000${photoUrl}` : photoUrl
    : null;

  if (imgSrc) {
    return (
      <img src={imgSrc} alt={name}
        className={`${sizes[size]} rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm`}
        onError={e => { e.target.style.display = 'none'; }} />
    );
  }
  return (
    <div className={`${sizes[size]} ${bgColor} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {initials}
    </div>
  );
};

const PhotoUpload = ({ value, onChange, name, sex }) => {
  const fileRef = useRef();
  const [preview, setPreview] = useState(value || '');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (value && value.startsWith('/uploads/')) {
      setPreview(`http://localhost:5000${value}`);
    } else {
      setPreview(value || '');
    }
  }, [value]);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Photo must be less than 2MB'); return; }
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
      const formData = new FormData();
      formData.append('photo', file);
      const { data } = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(data.url);
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => { setPreview(reader.result); onChange(reader.result); };
      reader.readAsDataURL(file);
    } finally { setUploading(false); }
  };

  const handleRemove = () => { setPreview(''); onChange(''); if (fileRef.current) fileRef.current.value = ''; };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {preview ? (
          <img src={preview} alt="Preview" className="w-24 h-24 rounded-full object-cover border-4 border-primary-100 dark:border-primary-900 shadow-md" />
        ) : (
          <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 border-dashed border-gray-200 dark:border-gray-700 ${sex === 'FEMALE' ? 'bg-pink-50 dark:bg-pink-900/10' : 'bg-blue-50 dark:bg-blue-900/10'}`}>
            <Camera size={28} className="text-gray-300 dark:text-gray-600" />
          </div>
        )}
        <button type="button" onClick={() => fileRef.current.click()}
          className="absolute bottom-0 right-0 w-7 h-7 bg-primary-600 hover:bg-primary-700 rounded-full flex items-center justify-center text-white shadow-md transition-colors">
          <Upload size={13} />
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
      <div className="flex gap-2">
        <button type="button" onClick={() => fileRef.current.click()} className="btn-secondary btn-sm text-xs" disabled={uploading}>
          {uploading ? 'Uploading...' : preview ? 'Change Photo' : 'Upload Photo'}
        </button>
        {preview && (
          <button type="button" onClick={handleRemove} className="btn-sm text-xs text-red-500 hover:text-red-700 border border-red-200 dark:border-red-800 rounded-lg px-3 py-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            Remove
          </button>
        )}
      </div>
      <p className="text-xs text-gray-400">JPG, PNG or WEBP • Max 2MB</p>
    </div>
  );
};

const PositionExtension = ({ form, setForm }) => {
  if (form.residentRole === 'RESIDENT') return null;

  const isBrgy = form.residentRole === 'BARANGAY_OFFICIAL';
  const positions = isBrgy ? BARANGAY_POSITIONS : SK_POSITIONS;
  const positionKey = isBrgy ? 'barangayPosition' : 'skPosition';

  return (
    <div className={`sm:col-span-2 rounded-xl border-2 p-4 space-y-4 transition-all duration-300 ${
      isBrgy
        ? 'border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-900/10'
        : 'border-green-200 dark:border-green-800/50 bg-green-50/50 dark:bg-green-900/10'
    }`}>
      <div className="flex items-center gap-2">
        <div className={`w-1 h-5 rounded-full ${isBrgy ? 'bg-amber-500' : 'bg-green-500'}`} />
        <h4 className={`text-sm font-semibold ${isBrgy ? 'text-amber-700 dark:text-amber-300' : 'text-green-700 dark:text-green-300'}`}>
          {isBrgy ? 'Barangay Official Details' : 'SK Member Details'}
        </h4>
        <span className="text-xs text-gray-400 ml-1">— specify the exact position</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="label">{isBrgy ? 'Barangay Position *' : 'SK Position *'}</label>
          <select className="input" value={form[positionKey]}
            onChange={e => setForm({ ...form, [positionKey]: e.target.value })}>
            <option value="">Select position...</option>
            {positions.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {!isBrgy && (
          <div className="sm:col-span-2">
            <label className="label">Committee Assignment <span className="text-gray-400 font-normal">(optional)</span></label>
            <input className="input" value={form.committeeAssignment}
              onChange={e => setForm({ ...form, committeeAssignment: e.target.value })}
              placeholder="e.g. Peace & Order, Education, Sports..." />
          </div>
        )}

        <div>
          <label className="label">Term Start *</label>
          <input type="date" className="input" value={form.termStart}
            onChange={e => setForm({ ...form, termStart: e.target.value })} />
        </div>

        <div>
          <label className="label">Term End *</label>
          <input type="date" className="input" value={form.termEnd}
            onChange={e => setForm({ ...form, termEnd: e.target.value })} />
        </div>
      </div>

      {form[positionKey] && (
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
          isBrgy
            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
            : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isBrgy ? 'bg-amber-500' : 'bg-green-500'}`} />
          Will be registered as: <span className="font-bold ml-1">{form[positionKey]}</span>
          {form.termStart && form.termEnd && (
            <span className="ml-2 text-gray-400 font-normal">
              ({format(new Date(form.termStart), 'MMM yyyy')} – {format(new Date(form.termEnd), 'MMM yyyy')})
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function ResidentsPage() {
  const [residents, setResidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ purok: '', sex: '', isSenior: '', isPWD: '', civilStatus: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [modal, setModal] = useState({ open: false, mode: 'create', data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, name: '' });
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(''); // ✅ FIX: inline error state
  const [viewModal, setViewModal] = useState({ open: false, data: null });

  const fetchResidents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, ...filters };
      Object.keys(params).forEach(k => (params[k] === '' || params[k] === undefined) && delete params[k]);
      const { data } = await api.get('/residents', { params });
      setResidents(data.residents);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, filters]);

  useEffect(() => { fetchResidents(); }, [fetchResidents]);

  const openCreate = () => {
    setForm(emptyForm);
    setFormError('');
    setModal({ open: true, mode: 'create', data: null });
  };

  const openEdit = (r) => {
    const nameParts = (r.fullName || '').trim().split(' ');
    setForm({
      ...emptyForm, ...r,
      firstName:           r.firstName || nameParts[0] || '',
      middleName:          r.middleName || '',
      lastName:            r.lastName || nameParts.slice(1).join(' ') || '',
      suffix:              r.suffix || '',
      address:             r.address || FIXED_ADDRESS,
      dateOfBirth:         r.dateOfBirth ? r.dateOfBirth.split('T')[0] : '',
      householdId:         r.householdId || '',
      photoUrl:            r.photoUrl || '',
      residentRole:        r.residentRole || 'RESIDENT',       // ✅ FIX: restored on edit
      barangayPosition:    r.barangayPosition || '',            // ✅ FIX: restored on edit
      skPosition:          r.skPosition || '',                  // ✅ FIX: restored on edit
      termStart:           r.termStart ? r.termStart.split('T')[0] : '',
      termEnd:             r.termEnd   ? r.termEnd.split('T')[0]   : '',
      committeeAssignment: r.committeeAssignment || '',
    });
    setFormError('');
    setModal({ open: true, mode: 'edit', data: r });
  };

  // ✅ FIX: validate official fields before sending to backend
  const handleSave = async () => {
    const validationError = validateOfficialForm(form);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      const fullName = [form.firstName, form.middleName, form.lastName, form.suffix]
        .filter(Boolean).join(' ').trim();
      const payload = { ...form, fullName, age: parseInt(form.age) };
      if (modal.mode === 'create') {
        await api.post('/residents', payload);
      } else {
        await api.put(`/residents/${modal.data.id}`, payload);
      }
      setModal({ open: false });
      fetchResidents();
    } catch (e) {
      setFormError(e.response?.data?.error || 'Save failed. Please try again.');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/residents/${deleteModal.id}`);
      setDeleteModal({ open: false });
      fetchResidents();
    } catch (e) { alert('Delete failed'); }
  };

  const getRoleMeta = (roleValue) => RESIDENT_ROLES.find(r => r.value === roleValue) || RESIDENT_ROLES[0];

  return (
    <div className="space-y-5 animate-fadein">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Residents</h1>
          <p className="page-subtitle">{total.toLocaleString()} total residents</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Resident
        </button>
      </div>

      {/* Search & Filter */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by name, address, occupation..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className={`btn-secondary gap-1.5 ${showFilters ? 'ring-2 ring-primary-300' : ''}`}>
          <Filter size={15} /> Filters
          {Object.values(filters).some(Boolean) && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
        </button>
      </div>

      {showFilters && (
        <div className="card p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 animate-fadein">
          <div>
            <label className="label">Purok</label>
            <select className="input" value={filters.purok} onChange={e => { setFilters({ ...filters, purok: e.target.value }); setPage(1); }}>
              <option value="">All</option>
              {PUROKS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Sex</label>
            <select className="input" value={filters.sex} onChange={e => { setFilters({ ...filters, sex: e.target.value }); setPage(1); }}>
              <option value="">All</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>
          <div>
            <label className="label">Civil Status</label>
            <select className="input" value={filters.civilStatus} onChange={e => { setFilters({ ...filters, civilStatus: e.target.value }); setPage(1); }}>
              <option value="">All</option>
              {CIVIL_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Senior Citizen</label>
            <select className="input" value={filters.isSenior} onChange={e => { setFilters({ ...filters, isSenior: e.target.value }); setPage(1); }}>
              <option value="">All</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
          <div>
            <label className="label">PWD</label>
            <select className="input" value={filters.isPWD} onChange={e => { setFilters({ ...filters, isPWD: e.target.value }); setPage(1); }}>
              <option value="">All</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Role</th>
                <th>Purok</th>
                <th>Age</th>
                <th>Sex</th>
                <th>Civil Status</th>
                <th>Voter</th>
                <th>PWD</th>
                <th>Senior</th>
                <th>Contact</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : residents.length === 0 ? (
                <tr><td colSpan={12} className="text-center py-10 text-gray-400">No residents found</td></tr>
              ) : residents.map(r => {
                const roleMeta = getRoleMeta(r.residentRole);
                return (
                  <tr key={r.id}>
                    <td><Avatar name={r.fullName} photoUrl={r.photoUrl} size="sm" sex={r.sex} /></td>
                    <td className="font-medium text-gray-900 dark:text-white whitespace-nowrap">{r.fullName}</td>
                    <td><span className={`badge ${roleMeta.badgeClass}`}>{roleMeta.badgeLabel}</span></td>
                    <td className="whitespace-nowrap">{r.purok}</td>
                    <td>{r.age}</td>
                    <td><span className={`badge ${r.sex === 'MALE' ? 'badge-blue' : 'badge-red'}`}>{r.sex}</span></td>
                    <td className="capitalize text-xs">{r.civilStatus}</td>
                    <td>{statusBadge(r.isVoter)}</td>
                    <td>{statusBadge(r.isPWD)}</td>
                    <td>{statusBadge(r.isSeniorCitizen)}</td>
                    <td className="text-xs text-gray-500">{r.contactNumber || '—'}</td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setViewModal({ open: true, data: r })} className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 transition-colors" title="View"><Eye size={14} /></button>
                        <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 transition-colors" title="Edit"><Pencil size={14} /></button>
                        <button onClick={() => setDeleteModal({ open: true, id: r.id, name: r.fullName })} className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} total={total} limit={10} />
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })}
        title={modal.mode === 'create' ? 'Add Resident' : 'Edit Resident'} size="lg">
        <div className="p-6">

          {/* Photo Upload */}
          <div className="flex justify-center mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            <PhotoUpload value={form.photoUrl} onChange={(val) => setForm({ ...form, photoUrl: val })}
              name={`${form.firstName} ${form.lastName}`} sex={form.sex} />
          </div>

          {/* Resident Classification */}
          <div className="mb-6">
            <label className="label mb-3">Resident Classification *</label>
            <div className="grid grid-cols-3 gap-3">
              {RESIDENT_ROLES.map(({ value, label, description, icon: Icon, activeClass, iconClass }) => (
                <button key={value} type="button"
                  onClick={() => {
                    setForm({ ...form, residentRole: value, barangayPosition: '', skPosition: '', termStart: '', termEnd: '', committeeAssignment: '' });
                    setFormError(''); // clear error when role changes
                  }}
                  className={`flex flex-col items-start gap-2.5 p-3.5 rounded-xl border-2 transition-all duration-200 text-left ${
                    form.residentRole === value
                      ? activeClass
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-transparent'
                  }`}>
                  <div className="flex items-center justify-between w-full">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      form.residentRole === value ? activeClass + ' border-0' : 'bg-gray-100 dark:bg-gray-800'
                    }`}>
                      <Icon size={15} className={form.residentRole === value ? iconClass : 'text-gray-400'} />
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                      form.residentRole === value
                        ? value === 'RESIDENT'          ? 'border-blue-500 bg-blue-500'
                          : value === 'BARANGAY_OFFICIAL' ? 'border-amber-500 bg-amber-500'
                          : 'border-green-500 bg-green-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {form.residentRole === value && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </div>
                  </div>
                  <div>
                    <p className={`text-xs font-semibold leading-tight ${
                      form.residentRole === value
                        ? value === 'RESIDENT'          ? 'text-blue-700 dark:text-blue-300'
                          : value === 'BARANGAY_OFFICIAL' ? 'text-amber-700 dark:text-amber-300'
                          : 'text-green-700 dark:text-green-300'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}>{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-tight">{description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Name Fields */}
            <div>
              <label className="label">First Name *</label>
              <input className="input" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="e.g. Juan" />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input className="input" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="e.g. Dela Cruz" />
            </div>
            <div>
              <label className="label">Middle Name</label>
              <input className="input" value={form.middleName} onChange={e => setForm({ ...form, middleName: e.target.value })} placeholder="e.g. Santos" />
            </div>
            <div>
              <label className="label">Suffix</label>
              <select className="input" value={form.suffix} onChange={e => setForm({ ...form, suffix: e.target.value })}>
                {SUFFIXES.map(s => <option key={s} value={s}>{s || 'None'}</option>)}
              </select>
            </div>

            {/* Fixed Address */}
            <div className="sm:col-span-2">
              <label className="label">Address</label>
              <div className="input bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 flex items-center gap-2 cursor-default select-none">
                <Search size={13} className="text-gray-400 flex-shrink-0" />
                <span className="truncate">{FIXED_ADDRESS}</span>
              </div>
            </div>

            {/* Purok */}
            <div>
              <label className="label">Purok / Sitio *</label>
              <select className="input" value={form.purok} onChange={e => setForm({ ...form, purok: e.target.value })}>
                <option value="">Select Purok...</option>
                {PUROKS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>

            {/* Date of Birth */}
            <div>
              <label className="label">Date of Birth *</label>
              <input type="date" className="input" value={form.dateOfBirth} onChange={e => {
                const dob = e.target.value;
                const age = dob ? Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000)) : '';
                setForm({ ...form, dateOfBirth: dob, age: age.toString(), isSeniorCitizen: age >= 60 });
              }} />
            </div>

            {/* Age */}
            <div>
              <label className="label">Age *</label>
              <input type="number" className="input" value={form.age}
                onChange={e => setForm({ ...form, age: e.target.value, isSeniorCitizen: parseInt(e.target.value) >= 60 })}
                min="0" max="120" />
            </div>

            {/* Sex */}
            <div>
              <label className="label">Sex *</label>
              <select className="input" value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>

            {/* Civil Status */}
            <div>
              <label className="label">Civil Status *</label>
              <select className="input" value={form.civilStatus} onChange={e => setForm({ ...form, civilStatus: e.target.value })}>
                {CIVIL_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            {/* Occupation */}
            <div>
              <label className="label">Occupation</label>
              <input className="input" value={form.occupation} onChange={e => setForm({ ...form, occupation: e.target.value })} placeholder="e.g. Tricycle Driver" />
            </div>

            {/* Contact */}
            <div className="sm:col-span-2">
              <label className="label">Contact Number</label>
              <input className="input" value={form.contactNumber} onChange={e => setForm({ ...form, contactNumber: e.target.value })} placeholder="09XXXXXXXXX" />
            </div>

            {/* Extended Position Form */}
            <PositionExtension form={form} setForm={setForm} />

            {/* Special Classifications */}
            <div className="sm:col-span-2">
              <label className="label mb-3">Special Classifications</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                {/* Registered Voter */}
                <button type="button" onClick={() => setForm({ ...form, isVoter: !form.isVoter })}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200 text-left ${
                    form.isVoter ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${form.isVoter ? 'bg-blue-500' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    <svg className={`w-4 h-4 ${form.isVoter ? 'text-white' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${form.isVoter ? 'text-blue-700 dark:text-blue-300' : 'text-gray-600 dark:text-gray-400'}`}>Registered Voter</p>
                    <p className="text-xs text-gray-400">{form.isVoter ? 'Yes' : 'No'}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${form.isVoter ? 'border-blue-500 bg-blue-500' : 'border-gray-300 dark:border-gray-600'}`}>
                    {form.isVoter && <CheckIcon className="w-3 h-3 text-white" />}
                  </div>
                </button>

                {/* PWD */}
                <button type="button" onClick={() => setForm({ ...form, isPWD: !form.isPWD })}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200 text-left ${
                    form.isPWD ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${form.isPWD ? 'bg-purple-500' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    <svg className={`w-4 h-4 ${form.isPWD ? 'text-white' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${form.isPWD ? 'text-purple-700 dark:text-purple-300' : 'text-gray-600 dark:text-gray-400'}`}>Person w/ Disability</p>
                    <p className="text-xs text-gray-400">{form.isPWD ? 'Yes' : 'No'}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${form.isPWD ? 'border-purple-500 bg-purple-500' : 'border-gray-300 dark:border-gray-600'}`}>
                    {form.isPWD && <CheckIcon className="w-3 h-3 text-white" />}
                  </div>
                </button>

                {/* Senior Citizen - Auto */}
                <div className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200 ${
                  form.isSeniorCitizen ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20' : 'border-gray-200 dark:border-gray-700 opacity-60'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${form.isSeniorCitizen ? 'bg-amber-400' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    <svg className={`w-4 h-4 ${form.isSeniorCitizen ? 'text-white' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${form.isSeniorCitizen ? 'text-amber-700 dark:text-amber-300' : 'text-gray-500'}`}>Senior Citizen</p>
                    <p className="text-xs text-gray-400">{form.isSeniorCitizen ? 'Auto-detected ✓' : 'Auto (age ≥ 60)'}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${form.isSeniorCitizen ? 'border-amber-400 bg-amber-400' : 'border-gray-300 dark:border-gray-600'}`}>
                    {form.isSeniorCitizen && <CheckIcon className="w-3 h-3 text-white" />}
                  </div>
                </div>

              </div>
            </div>

            {/* ✅ FIX: Inline form error shown above action buttons */}
            {formError && (
              <div className="sm:col-span-2 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                {formError}
              </div>
            )}

            {/* Buttons */}
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
              <button onClick={() => setModal({ open: false })} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : modal.mode === 'create' ? 'Add Resident' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal isOpen={viewModal.open} onClose={() => setViewModal({ open: false })} title="Resident Profile" size="md">
        {viewModal.data && (() => {
          const roleMeta = getRoleMeta(viewModal.data.residentRole);
          const positionLabel = viewModal.data.residentRole === 'BARANGAY_OFFICIAL'
            ? viewModal.data.barangayPosition
            : viewModal.data.residentRole === 'SK_MEMBER'
            ? viewModal.data.skPosition
            : null;

          return (
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                {viewModal.data.photoUrl ? (
                  <img
                    src={viewModal.data.photoUrl.startsWith('/uploads/') ? `http://localhost:5000${viewModal.data.photoUrl}` : viewModal.data.photoUrl}
                    alt={viewModal.data.fullName}
                    className="w-20 h-20 rounded-2xl object-cover border-4 border-primary-100 dark:border-primary-900 shadow-md"
                  />
                ) : (
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md ${viewModal.data.sex === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-500'}`}>
                    {viewModal.data.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{viewModal.data.fullName}</h3>
                  <p className="text-sm text-gray-500">{viewModal.data.purok}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`badge ${viewModal.data.sex === 'MALE' ? 'badge-blue' : 'badge-red'}`}>{viewModal.data.sex}</span>
                    <span className={`badge ${roleMeta.badgeClass}`}>{roleMeta.badgeLabel}</span>
                  </div>
                </div>
              </div>

              {positionLabel && (
                <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                  viewModal.data.residentRole === 'BARANGAY_OFFICIAL'
                    ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10'
                    : 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${viewModal.data.residentRole === 'BARANGAY_OFFICIAL' ? 'bg-amber-500' : 'bg-green-500'}`}>
                    {viewModal.data.residentRole === 'BARANGAY_OFFICIAL'
                      ? <Building2 size={14} className="text-white" />
                      : <Star size={14} className="text-white" />
                    }
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${viewModal.data.residentRole === 'BARANGAY_OFFICIAL' ? 'text-amber-700 dark:text-amber-300' : 'text-green-700 dark:text-green-300'}`}>
                      {positionLabel}
                    </p>
                    {viewModal.data.termStart && viewModal.data.termEnd && (
                      <p className="text-xs text-gray-400">
                        {format(new Date(viewModal.data.termStart), 'MMM yyyy')} – {format(new Date(viewModal.data.termEnd), 'MMM yyyy')}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { l: 'Age',          v: viewModal.data.age },
                  { l: 'Civil Status', v: viewModal.data.civilStatus },
                  { l: 'Occupation',   v: viewModal.data.occupation || '—' },
                  { l: 'Contact',      v: viewModal.data.contactNumber || '—' },
                  { l: 'Date of Birth',v: viewModal.data.dateOfBirth ? format(new Date(viewModal.data.dateOfBirth), 'MMM d, yyyy') : '—' },
                  { l: 'Address',      v: viewModal.data.address, full: true },
                ].map(({ l, v, full }) => (
                  <div key={l} className={`${full ? 'col-span-2' : ''} p-3 bg-gray-50 dark:bg-gray-800 rounded-lg`}>
                    <div className="text-xs text-gray-400 mb-0.5">{l}</div>
                    <div className="font-medium text-gray-800 dark:text-gray-200">{v}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {statusBadge(viewModal.data.isVoter, 'Voter', 'Non-Voter')}
                {viewModal.data.isPWD && <span className="badge badge-blue">PWD</span>}
                {viewModal.data.isSeniorCitizen && <span className="badge badge-yellow">Senior Citizen</span>}
              </div>
            </div>
          );
        })()}
      </Modal>

      <ConfirmDelete isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })} onConfirm={handleDelete} label={deleteModal.name} />
    </div>
  );
}