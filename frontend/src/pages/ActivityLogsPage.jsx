import { useEffect, useState, useCallback } from 'react';
import { Search, ScrollText, Activity } from 'lucide-react';
import api from '../utils/api';
import Pagination from '../components/ui/Pagination';
import { format } from 'date-fns';

const actionColors = {
  CREATE: 'badge-green',
  UPDATE: 'badge-yellow',
  DELETE: 'badge-red',
  LOGIN: 'badge-blue',
  BULK_CREATE: 'badge-green',
  SYSTEM_INIT: 'badge-gray',
};

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/logs', { params: { page, limit: 20, search } });
      setLogs(data.logs);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="space-y-5 animate-fadein">
      <div className="page-header">
        <h1 className="page-title">Activity Logs</h1>
        <p className="page-subtitle">System activity and audit trail</p>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by action or description..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">
                  <ScrollText size={32} className="mx-auto text-gray-200 dark:text-gray-700 mb-2" />
                  No activity logs yet
                </td></tr>
              ) : logs.map(log => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap text-xs text-gray-500">{format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}</td>
                  <td className="whitespace-nowrap">
                    <div>
                      <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">{log.user?.name || 'System'}</div>
                      {log.user?.role && <div className="text-xs text-gray-400">{log.user.role}</div>}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${actionColors[log.action] || 'badge-gray'}`}>{log.action}</span>
                  </td>
                  <td className="text-xs text-gray-500">{log.entity || '—'}</td>
                  <td className="text-xs text-gray-600 dark:text-gray-400 max-w-sm truncate">{log.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} total={total} limit={20} />
      </div>
    </div>
  );
}
