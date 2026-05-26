import { useEffect, useState } from 'react';
import { Download, FileText, Users, UserCheck, Accessibility, Vote, AlertTriangle, BarChart3 } from 'lucide-react';
import api from '../utils/api';
import { format } from 'date-fns';

const REPORT_TYPES = [
  { type: 'residents', label: 'All Residents', icon: Users, color: 'blue', desc: 'Complete list of all registered residents' },
  { type: 'seniors', label: 'Senior Citizens', icon: UserCheck, color: 'amber', desc: 'Residents aged 60 and above' },
  { type: 'pwd', label: 'Persons w/ Disability', icon: Accessibility, color: 'purple', desc: 'Registered PWD residents' },
  { type: 'voters', label: 'Registered Voters', icon: Vote, color: 'green', desc: 'Residents registered as voters' },
  { type: 'documents', label: 'Document Requests', icon: FileText, color: 'indigo', desc: 'All document request history' },
  { type: 'incidents', label: 'Incident Reports', icon: AlertTriangle, color: 'red', desc: 'All recorded barangay incidents' },
];

const colorClasses = {
  blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800',
  amber: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-800',
  purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-800',
  green: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800',
  indigo: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800',
  red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-800',
};

function exportCSV(data, filename) {
  if (!data || data.length === 0) return alert('No data to export');
  const keys = Object.keys(data[0]).filter(k => !['household', 'documentRequests'].includes(k));
  const rows = [keys.join(','), ...data.map(row =>
    keys.map(k => {
      const v = row[k];
      if (v === null || v === undefined) return '';
      if (typeof v === 'object') return JSON.stringify(v).replace(/,/g, ';');
      return String(v).includes(',') ? `"${v}"` : v;
    }).join(',')
  )];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
}

export default function ReportsPage() {
  const [loading, setLoading] = useState({});
  const [previews, setPreviews] = useState({});

  const handleDownload = async (type) => {
    setLoading(prev => ({ ...prev, [type]: true }));
    try {
      const { data } = await api.get('/reports', { params: { type } });
      exportCSV(data.data, data.filename);
      setPreviews(prev => ({ ...prev, [type]: { total: data.total, loaded: true } }));
    } catch (e) { alert('Failed to generate report'); }
    finally { setLoading(prev => ({ ...prev, [type]: false })); }
  };

  const handlePreview = async (type) => {
    setLoading(prev => ({ ...prev, [`prev_${type}`]: true }));
    try {
      const { data } = await api.get('/reports', { params: { type } });
      setPreviews(prev => ({ ...prev, [type]: { total: data.total, loaded: true, data: data.data.slice(0, 5) } }));
    } catch (e) { console.error(e); }
    finally { setLoading(prev => ({ ...prev, [`prev_${type}`]: false })); }
  };

  return (
    <div className="space-y-6 animate-fadein">
      <div className="page-header">
        <h1 className="page-title">Reports & Export</h1>
        <p className="page-subtitle">Generate and download barangay reports</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORT_TYPES.map(({ type, label, icon: Icon, color, desc }) => (
          <div key={type} className="card p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClasses[color]}`}>
                <Icon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">{label}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                {previews[type]?.loaded && (
                  <p className="text-xs text-gray-500 mt-1">
                    <span className="font-semibold">{previews[type].total}</span> records
                  </p>
                )}
              </div>
            </div>

            {previews[type]?.data && (
              <div className="bg-gray-50 dark:bg-gray-800/60 rounded-lg p-3 text-xs text-gray-600 dark:text-gray-400">
                <p className="font-semibold mb-2 text-gray-500">Preview (first 5):</p>
                {previews[type].data.map((row, i) => (
                  <div key={i} className="truncate py-0.5 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    {row.fullName || row.residentName || row.incidentType || `Record ${i + 1}`}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-auto">
              <button
                onClick={() => handlePreview(type)}
                disabled={loading[`prev_${type}`]}
                className="btn-secondary btn-sm flex-1"
              >
                {loading[`prev_${type}`] ? 'Loading...' : 'Preview'}
              </button>
              <button
                onClick={() => handleDownload(type)}
                disabled={loading[type]}
                className="btn-primary btn-sm flex-1"
              >
                <Download size={13} />
                {loading[type] ? 'Generating...' : 'CSV'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2 flex items-center gap-2">
          <BarChart3 size={16} className="text-primary-500" /> Export Notes
        </h3>
        <ul className="text-sm text-gray-500 dark:text-gray-400 space-y-1 list-disc list-inside">
          <li>Reports are exported in CSV format, compatible with Excel and Google Sheets</li>
          <li>All data reflects real-time records from the database</li>
          <li>Date in exported filename corresponds to the export date</li>
          <li>For PDF export, use the Print function in your spreadsheet application</li>
        </ul>
      </div>
    </div>
  );
}
