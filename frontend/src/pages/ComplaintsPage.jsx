import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, MessageSquare } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ConfirmDelete from '../components/ui/ConfirmDelete';
import Pagination from '../components/ui/Pagination';
import { format } from 'date-fns';

const emptyForm = { residentName: '', complaintDetails: '', status: 'OPEN', resolutionNotes: '' };

const statusBadge = (s) => {
  const map = {
    OPEN: <span className="badge badge-red">Open</span>,
    UNDER_REVIEW: <span className="badge badge-yellow">Under Review</span>,
    RESOLVED: <span className="badge badge-green">Resolved</span>,
    DISMISSED: <span className="badge badge-gray">Dismissed</span>,
  };
  return map[s] || <span className="badge badge-gray">{s}</span>;
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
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

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints', { params: { page, limit: 10, search, status: statusFilter } });
      setComplaints(data.complaints);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'create') await api.post('/complaints', form);
      else await api.put(`/complaints/${modal.data.id}`, form);
      setModal({ open: false });
      fetchComplaints();
    } catch (e) { alert(e.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/complaints/${deleteModal.id}`);
      setDeleteModal({ open: false });
      fetchComplaints();
    } catch (e) { alert('Delete failed'); }
  };

  return (
    <div className="space-y-5 animate-fadein">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Complaints</h1>
          <p className="page-subtitle">Resident complaints management</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setModal({ open: true, mode: 'create' }); }} className="btn-primary">
          <Plus size={16} /> File Complaint
        </button>
      </div>

      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by resident or details..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input w-auto" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="DISMISSED">Dismissed</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Resident</th>
                <th>Complaint</th>
                <th>Date Filed</th>
                <th>Status</th>
                <th>Resolution</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : complaints.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No complaints found</td></tr>
              ) : complaints.map((c, i) => (
                <tr key={c.id}>
                  <td className="text-xs text-gray-400 font-mono">{String(c.id).padStart(4, '0')}</td>
                  <td className="font-medium whitespace-nowrap">{c.residentName}</td>
                  <td className="text-xs text-gray-500 max-w-xs truncate">{c.complaintDetails}</td>
                  <td className="whitespace-nowrap text-xs">{format(new Date(c.dateFiled), 'MMM d, yyyy')}</td>
                  <td>{statusBadge(c.status)}</td>
                  <td className="text-xs text-gray-500 max-w-xs truncate">{c.resolutionNotes || '—'}</td>
                  <td>
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => { setForm({ residentName: c.residentName, complaintDetails: c.complaintDetails, status: c.status, resolutionNotes: c.resolutionNotes || '' }); setModal({ open: true, mode: 'edit', data: c }); }} className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setDeleteModal({ open: true, id: c.id })} className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors">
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

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })} title={modal.mode === 'create' ? 'File Complaint' : 'Update Complaint'} size="md">
        <div className="p-6 space-y-4">
          <div>
            <label className="label">Resident Name *</label>
            <input className="input" value={form.residentName} onChange={e => setForm({ ...form, residentName: e.target.value })} placeholder="Full name of complainant" />
          </div>
          <div>
            <label className="label">Complaint Details *</label>
            <textarea className="input h-24 resize-none" value={form.complaintDetails} onChange={e => setForm({ ...form, complaintDetails: e.target.value })} placeholder="Describe the complaint in detail..." />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="OPEN">Open</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="RESOLVED">Resolved</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
          {['RESOLVED', 'DISMISSED'].includes(form.status) && (
            <div>
              <label className="label">Resolution Notes</label>
              <textarea className="input h-16 resize-none" value={form.resolutionNotes} onChange={e => setForm({ ...form, resolutionNotes: e.target.value })} placeholder="How was this complaint resolved or dismissed?" />
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button onClick={() => setModal({ open: false })} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : modal.mode === 'create' ? 'File Complaint' : 'Update'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDelete isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })} onConfirm={handleDelete} label="this complaint" />
    </div>
  );
}
