import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, Home, Users, UserPlus, X, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ConfirmDelete from '../components/ui/ConfirmDelete';
import Pagination from '../components/ui/Pagination';

const emptyForm = { householdNumber: '', address: 'Barangay Solsogon, Santa Margarita, Samar, Philippines', purok: '' };
const PUROKS = ['Purok 1','Purok 2','Purok 3','Purok 4','Purok 5','Sitio Riverside','Sitio Crossing'];

export default function HouseholdsPage() {
  const [households, setHouseholds] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open: false, mode: 'create', data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, name: '' });
  const [membersModal, setMembersModal] = useState({ open: false, household: null });
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const [memberSearch, setMemberSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentMembers, setCurrentMembers] = useState([]);
  const [memberSaving, setMemberSaving] = useState(false);

  const [newMemberSearch, setNewMemberSearch] = useState('');
  const [newMemberResults, setNewMemberResults] = useState([]);
  const [newMemberLoading, setNewMemberLoading] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);

  const fetchHouseholds = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/households', { params: { page, limit: 10, search } });
      setHouseholds(data.households);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchHouseholds(); }, [fetchHouseholds]);

  useEffect(() => {
    if (!newMemberSearch.trim() || newMemberSearch.length < 2) { setNewMemberResults([]); return; }
    const timer = setTimeout(async () => {
      setNewMemberLoading(true);
      try {
        const { data } = await api.get('/residents', { params: { search: newMemberSearch, limit: 10 } });
        const selectedIds = new Set(selectedMembers.map(m => m.id));
        setNewMemberResults(data.residents.filter(r => !selectedIds.has(r.id)));
      } catch (e) { console.error(e); }
      finally { setNewMemberLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [newMemberSearch, selectedMembers]);

  useEffect(() => {
    if (!memberSearch.trim() || memberSearch.length < 2) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const { data } = await api.get('/residents', { params: { search: memberSearch, limit: 10 } });
        const currentIds = new Set(currentMembers.map(m => m.id));
        setSearchResults(data.residents.filter(r => !currentIds.has(r.id)));
      } catch (e) { console.error(e); }
      finally { setSearchLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [memberSearch, currentMembers]);

  const openCreate = () => { setForm(emptyForm); setSelectedMembers([]); setNewMemberSearch(''); setNewMemberResults([]); setModal({ open: true, mode: 'create', data: null }); };
  const openEdit = (h) => { setForm({ householdNumber: h.householdNumber, address: h.address, purok: h.purok }); setModal({ open: true, mode: 'edit', data: h }); };
  const openMembersModal = (household) => { setMembersModal({ open: true, household }); setCurrentMembers(household.members || []); setMemberSearch(''); setSearchResults([]); };

  const handleAddNewMember = (resident) => { setSelectedMembers(prev => [...prev, resident]); setNewMemberResults(prev => prev.filter(r => r.id !== resident.id)); setNewMemberSearch(''); };
  const handleRemoveNewMember = (id) => { setSelectedMembers(prev => prev.filter(m => m.id !== id)); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        const { data: newHousehold } = await api.post('/households', form);
        if (selectedMembers.length > 0) {
          await Promise.all(selectedMembers.map(m => api.put(`/residents/${m.id}`, { householdId: newHousehold.id })));
        }
      } else {
        await api.put(`/households/${modal.data.id}`, form);
      }
      setModal({ open: false }); setSelectedMembers([]); fetchHouseholds();
    } catch (e) { alert(e.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleAddMember = async (resident) => {
    setMemberSaving(true);
    try {
      await api.put(`/residents/${resident.id}`, { householdId: membersModal.household.id });
      setCurrentMembers(prev => [...prev, resident]);
      setSearchResults(prev => prev.filter(r => r.id !== resident.id));
      setMemberSearch(''); fetchHouseholds();
    } catch (e) { alert('Failed to add member'); }
    finally { setMemberSaving(false); }
  };

  const handleRemoveMember = async (resident) => {
    setMemberSaving(true);
    try {
      await api.put(`/residents/${resident.id}`, { householdId: null });
      setCurrentMembers(prev => prev.filter(m => m.id !== resident.id));
      fetchHouseholds();
    } catch (e) { alert('Failed to remove member'); }
    finally { setMemberSaving(false); }
  };

  const handleDelete = async () => {
    try { await api.delete(`/households/${deleteModal.id}`); setDeleteModal({ open: false }); fetchHouseholds(); }
    catch (e) { alert('Delete failed'); }
  };

  return (
    <div className="space-y-5 animate-fadein">
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Households</h1>
          <p className="page-subtitle">{total} registered households</p>
        </div>
        <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Add Household</button>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by household number, purok, address..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Household #</th>
                <th>Purok</th>
                <th>Address</th>
                <th>Members</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : households.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">No households found</td></tr>
              ) : households.map(h => (
                <>
                  <tr key={h.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                          <Home size={13} className="text-blue-500" />
                        </div>
                        <span className="font-mono font-semibold text-xs text-gray-700 dark:text-gray-300">{h.householdNumber}</span>
                      </div>
                    </td>
                    <td className="text-sm text-gray-600 dark:text-gray-400">{h.purok}</td>
                    <td className="max-w-xs truncate text-sm text-gray-500">{h.address}</td>
                    <td>
                      <button onClick={() => setExpandedId(expandedId === h.id ? null : h.id)}
                        className="flex items-center gap-1.5 text-primary-600 dark:text-primary-400 hover:underline text-xs font-medium">
                        <Users size={12} />
                        {h.members?.length || 0} member{h.members?.length !== 1 ? 's' : ''}
                        {expandedId === h.id ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openMembersModal(h)}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/20 transition-colors" title="Manage Members">
                          <UserPlus size={14} />
                        </button>
                        <button onClick={() => openEdit(h)}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 transition-colors" title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteModal({ open: true, id: h.id, name: h.householdNumber })}
                          className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedId === h.id && (
                    <tr key={`${h.id}-members`} className="bg-gray-50/60 dark:bg-gray-800/30">
                      <td colSpan={5} className="px-6 py-3">
                        {h.members?.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {h.members.map(m => (
                              <span key={m.id} className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${m.sex === 'FEMALE' ? 'bg-pink-400' : 'bg-blue-400'}`} />
                                {m.fullName} <span className="text-gray-400">({m.age})</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">No members yet. Click the manage button to add members.</p>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} total={total} limit={10} />
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => { setModal({ open: false }); setSelectedMembers([]); }}
        title={modal.mode === 'create' ? 'Add Household' : 'Edit Household'} size="md">
        <div className="p-6 space-y-4">
          <div>
            <label className="label">Household Number *</label>
            <input className="input" value={form.householdNumber}
              onChange={e => setForm({ ...form, householdNumber: e.target.value })} placeholder="HH-2024-001" />
          </div>
          <div>
            <label className="label">Purok / Sitio *</label>
            <select className="input" value={form.purok} onChange={e => setForm({ ...form, purok: e.target.value })}>
              <option value="">Select...</option>
              {PUROKS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Address *</label>
            <input className="input" value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })} />
          </div>

          {modal.mode === 'create' && (
            <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-3">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-primary-500" />
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Add Household Members</h3>
                <span className="text-xs text-gray-400">(optional)</span>
              </div>
              {selectedMembers.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                  {selectedMembers.map(m => (
                    <span key={m.id} className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-700 dark:text-gray-300">
                      <span className={`w-2 h-2 rounded-full ${m.sex === 'FEMALE' ? 'bg-pink-400' : 'bg-blue-400'}`} />
                      {m.fullName}
                      <button onClick={() => handleRemoveNewMember(m.id)} className="ml-0.5 text-gray-400 hover:text-red-500 transition-colors"><X size={11} /></button>
                    </span>
                  ))}
                </div>
              )}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="input pl-9" placeholder="Search resident by name..." value={newMemberSearch}
                  onChange={e => setNewMemberSearch(e.target.value)} />
              </div>
              {newMemberLoading && <p className="text-xs text-gray-400 text-center">Searching...</p>}
              {newMemberResults.length > 0 && (
                <div className="space-y-1.5 max-h-40 overflow-y-auto border border-gray-100 dark:border-gray-700 rounded-xl p-2 bg-gray-50 dark:bg-gray-800/40">
                  {newMemberResults.map(r => (
                    <div key={r.id} className="flex items-center justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${r.sex === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-500'}`}>
                          {r.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{r.fullName}</p>
                          <p className="text-xs text-gray-400">{r.purok} · Age {r.age} · {r.sex}</p>
                        </div>
                      </div>
                      <button onClick={() => handleAddNewMember(r)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 text-xs font-medium border border-green-200 dark:border-green-800 transition-colors">
                        <Plus size={11} /> Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {newMemberSearch.length >= 2 && !newMemberLoading && newMemberResults.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-2 bg-gray-50 dark:bg-gray-800/40 rounded-lg">No residents found for "{newMemberSearch}"</p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button onClick={() => { setModal({ open: false }); setSelectedMembers([]); }} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : modal.mode === 'create' ? 'Add Household' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Manage Members Modal */}
      <Modal isOpen={membersModal.open}
        onClose={() => { setMembersModal({ open: false, household: null }); setMemberSearch(''); setSearchResults([]); }}
        title={`Manage Members — ${membersModal.household?.householdNumber || ''}`} size="md">
        <div className="p-6 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Users size={14} className="text-primary-500" />
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Current Members</h3>
              <span className="badge badge-blue">{currentMembers.length}</span>
            </div>
            {currentMembers.length === 0 ? (
              <div className="text-center py-6 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                <Users size={20} className="mx-auto text-gray-300 mb-2" />
                <p className="text-xs text-gray-400">No members yet.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {currentMembers.map(m => (
                  <div key={m.id} className="flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${m.sex === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-500'}`}>
                        {m.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{m.fullName}</p>
                        <p className="text-xs text-gray-400">{m.sex} · Age {m.age}</p>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveMember(m)} disabled={memberSaving}
                      className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800" />
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 mb-3">
              <UserPlus size={14} className="text-green-500" /> Add Members
            </h3>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input pl-9" placeholder="Search resident by name..."
                value={memberSearch} onChange={e => setMemberSearch(e.target.value)} />
            </div>
            {searchLoading && <p className="text-xs text-gray-400 mt-2 text-center">Searching...</p>}
            {searchResults.length > 0 && (
              <div className="mt-2 space-y-1.5 max-h-48 overflow-y-auto border border-gray-100 dark:border-gray-700 rounded-xl p-2 bg-gray-50 dark:bg-gray-800/40">
                {searchResults.map(r => (
                  <div key={r.id} className="flex items-center justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${r.sex === 'FEMALE' ? 'bg-pink-500' : 'bg-blue-500'}`}>
                        {r.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{r.fullName}</p>
                        <p className="text-xs text-gray-400">{r.purok} · Age {r.age} · {r.sex}</p>
                      </div>
                    </div>
                    <button onClick={() => handleAddMember(r)} disabled={memberSaving}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 text-xs font-medium border border-green-200 dark:border-green-800 transition-colors">
                      <Plus size={12} /> Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex justify-end pt-2 border-t border-gray-100 dark:border-gray-800">
            <button onClick={() => { setMembersModal({ open: false }); setMemberSearch(''); setSearchResults([]); }} className="btn-primary">Done</button>
          </div>
        </div>
      </Modal>

      <ConfirmDelete isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false })} onConfirm={handleDelete} label={deleteModal.name} />
    </div>
  );
}