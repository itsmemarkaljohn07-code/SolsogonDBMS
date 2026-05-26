import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ConfirmDelete from '../components/ui/ConfirmDelete';
import Pagination from '../components/ui/Pagination';
import { format } from 'date-fns';

const INCIDENT_TYPES = ['Theft','Dispute','Noise Complaint','Trespassing','Vandalism','Domestic Issue','Missing Person','Physical Assault','Illegal Parking','Other'];
const emptyForm = { incidentType: '', dateTime: '', personsInvolved: '', description: '', status: 'OPEN', resolution: '' };

const StatusBadge = ({ status }) => {
  if (status === 'RESOLVED') return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
      <CheckCircle size={10} /> Resolved
    </span>
  );
  if (status === 'CLOSED') return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
      Closed
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400">
      <AlertTriangle size={10} /> Open
    </span>
  );
};

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState({ open: false, mode: 'create', data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/incidents', { params: { page, limit: 10, search, status: statusFilter } });
      setIncidents(data.incidents);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchIncidents(); }, [fetchIncidents]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'create') await api.post('/incidents', form);
      else await api.put(`/incidents/${modal.data.id}`, form);
      setModal({ open: false }); fetchIncidents();
    } catch (e) { alert(e.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/incidents/${deleteModal.id}`); setDeleteModal({ open: false }); fetchIncidents(); }
    catch (e) { alert('Delete failed'); }
  };

  const handleResolve = async (id) => {
    try { await api.put(`/incidents/${id}`, { status: 'RESOLVED' }); fetchIncidents(); }
    catch (e) { alert('Failed to resolve'); }
  };

  const openStats = [
    { label: 'Total', count: total, color: 'text-gray-700 dark:text-gray-200' },
    { label: 'Open', count: incidents.filter(i => i.status === 'OPEN').length, color: 'text-red-600 dark:text-red-400' },
    { label: 'Resolved', count: incidents.filter(i => i.status === 'RESOLVED').length, color: 'text-emerald-600 dark:text-emerald-400' },
  ];

  return (
    <div className="space-y-5 animate-fadein">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Incident / Blotter</h1>
          <p className="page-subtitle">Track and manage barangay incidents</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setModal({ open: true, mode: 'create' }); }} className="btn-primary">
          <Plus size={16} /> Record Incident
        </button>
      </div>

      {/* Search & filter */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by type, persons, description..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input w-auto" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Date & Time</th>
                <th>Persons Involved</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : incidents.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No incidents found</td></tr>
              ) : incidents.map(inc => (
                <tr key={inc.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${inc.status === 'OPEN' ? 'bg-red-50 dark:bg-red-900/20' : inc.status === 'RESOLVED' ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
                        <AlertTriangle size={12} className={inc.status === 'OPEN' ? 'text-red-500' : inc.status === 'RESOLVED' ? 'text-emerald-500' : 'text-gray-400'} />
                      </div>
                      <span className="font-medium text-sm text-gray-800 dark:text-gray-200 whitespace-nowrap">{inc.incidentType}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-xs text-gray-500">
                    {format(new Date(inc.dateTime), 'MMM d, yyyy')}<br/>
                    <span className="text-gray-400">{format(new Date(inc.dateTime), 'h:mm a')}</span>
                  </td>
                  <td className="text-xs text-gray-500 max-w-[150px] truncate">{inc.personsInvolved}</td>
                  <td className="text-xs text-gray-400 max-w-xs truncate">{inc.description}</td>
                  <td><StatusBadge status={inc.status} /></td>
                  <td>
                    <div className="flex items-center justify-center gap-1">
                      {inc.status === 'OPEN' && (
                        <button onClick={() => handleResolve(inc.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20 transition-colors" title="Mark Resolved">
                          <CheckCircle size={14} />
                        </button>
                      )}
                      <button onClick={() => { setForm({ ...inc, dateTime: inc.dateTime ? inc.dateTime.slice(0, 16) : '' }); setModal({ open: true, mode: 'edit', data: inc }); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleteModal({ open: true, id: inc.id })}
                        className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} total={total} limit={10} />
      </div>

      {/* Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })}
        title={modal.mode === 'create' ? 'Record Incident' : 'Edit Incident'} size="md">
        <div className="p-6 space-y-4">
          <div>
            <label className="label">Incident Type *</label>
            <select className="input" value={form.incidentType} onChange={e => setForm({ ...form, incidentType: e.target.value })}>
              <option value="">Select type...</option>
              {INCIDENT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Date & Time *</label>
            <input type="datetime-local" className="input" value={form.dateTime}
              onChange={e => setForm({ ...form, dateTime: e.target.value })} />
          </div>
          <div>
            <label className="label">Persons Involved *</label>
            <input className="input" value={form.personsInvolved}
              onChange={e => setForm({ ...form, personsInvolved: e.target.value })} placeholder="Names of persons involved" />
          </div>
          <div>
            <label className="label">Description *</label>
            <textarea className="input h-20 resize-none" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the incident..." />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="OPEN">Open</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          {form.status !== 'OPEN' && (
            <div>
              <label className="label">Resolution Notes</label>
              <textarea className="input h-16 resize-none" value={form.resolution}
                onChange={e => setForm({ ...form, resolution: e.target.value })} placeholder="How was this resolved?" />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button onClick={() => setModal({ open: false })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : modal.mode === 'create' ? 'Record Incident' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDelete isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })} onConfirm={handleDelete} label="this incident" />
    </div>
  );
}