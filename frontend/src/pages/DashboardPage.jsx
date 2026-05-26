import { useEffect, useState, useCallback } from 'react';
import { Users, Home, FileText, AlertTriangle, UserCheck, Accessibility, Vote, TrendingUp, RefreshCw, CheckCircle, Plus, AlertCircle, MessageSquare } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../utils/api';
import StatCard from '../components/ui/StatCard';
import { format, formatDistanceToNow } from 'date-fns';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const GENDER_COLORS = ['#3b82f6', '#ec4899'];

const actionIcon = (action, entity) => {
  if (entity === 'Resident')        return <Users size={11} className="text-blue-500" />;
  if (entity === 'DocumentRequest') return <FileText size={11} className="text-purple-500" />;
  if (entity === 'Incident')        return <AlertTriangle size={11} className="text-red-500" />;
  if (entity === 'Complaint')       return <MessageSquare size={11} className="text-amber-500" />;
  if (action === 'CREATE')          return <Plus size={11} className="text-green-500" />;
  if (action === 'UPDATE')          return <CheckCircle size={11} className="text-blue-500" />;
  return <TrendingUp size={11} className="text-gray-400" />;
};

const actionColor = (entity) => {
  if (entity === 'Resident')        return 'bg-blue-100 dark:bg-blue-900/30';
  if (entity === 'DocumentRequest') return 'bg-purple-100 dark:bg-purple-900/30';
  if (entity === 'Incident')        return 'bg-red-100 dark:bg-red-900/30';
  if (entity === 'Complaint')       return 'bg-amber-100 dark:bg-amber-900/30';
  return 'bg-gray-100 dark:bg-gray-800';
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const { data } = await api.get('/dashboard/stats');
      setStats(data);
      setLastUpdated(new Date());
    } catch (e) {
      console.error('Dashboard fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => fetchStats(true), 30000);
    return () => clearInterval(interval);
  }, [fetchStats]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-sm text-gray-400">Loading dashboard...</p>
      </div>
    </div>
  );

  const genderData = [
    { name: 'Male',   value: stats?.population?.male   || 0 },
    { name: 'Female', value: stats?.population?.female || 0 },
  ];

  const ageData = stats?.ageGroups ? [
    { name: 'Children\n(0-17)',  count: Number(stats.ageGroups.children || 0) },
    { name: 'Youth\n(18-35)',    count: Number(stats.ageGroups.youth    || 0) },
    { name: 'Adults\n(36-59)',   count: Number(stats.ageGroups.adults   || 0) },
    { name: 'Seniors\n(60+)',    count: Number(stats.ageGroups.seniors  || 0) },
  ] : [];

  // ✅ FIX: Use purok names as-is — already clean "Purok 1" through "Purok 7"
  //         No shortening needed, no Sitio entries to strip
  const purokData = (stats?.purokData || []).map(p => ({
    name:  p.purok,
    count: p.count,
  }));

  const totalResidents = stats?.population?.total || 0;
  const totalHouseholds = stats?.households       || 0;
  const totalDocs       = stats?.documents?.total || 0;
  const pendingDocs     = stats?.documents?.pending || 0;
  const openIncidents   = stats?.incidents?.open  || 0;
  const seniors         = stats?.sectors?.seniors || 0;
  const pwd             = stats?.sectors?.pwd     || 0;
  const voters          = stats?.sectors?.voters  || 0;
  const male            = stats?.population?.male   || 0;
  const female          = stats?.population?.female || 0;

  return (
    <div className="space-y-5 animate-fadein">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Barangay Solsogon — Population & Services Overview</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-gray-400 hidden sm:block">
              Updated {formatDistanceToNow(lastUpdated, { addSuffix: true })}
            </span>
          )}
          <button
            onClick={() => fetchStats(true)}
            disabled={refreshing}
            className="btn-secondary gap-1.5 text-xs"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Primary stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Residents"
          value={totalResidents.toLocaleString()}
          icon={Users} color="blue"
          sub={`${male.toLocaleString()} M / ${female.toLocaleString()} F`}
        />
        <StatCard
          label="Households"
          value={totalHouseholds.toLocaleString()}
          icon={Home} color="green"
        />
        <StatCard
          label="Document Requests"
          value={totalDocs.toLocaleString()}
          icon={FileText} color="purple"
          sub={`${pendingDocs} pending`}
        />
        <StatCard
          label="Open Incidents"
          value={openIncidents.toLocaleString()}
          icon={AlertTriangle} color="red"
        />
      </div>

      {/* Secondary stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Senior Citizens"       value={seniors.toLocaleString()} icon={UserCheck}    color="amber"  />
        <StatCard label="Persons w/ Disability" value={pwd.toLocaleString()}     icon={Accessibility} color="indigo" />
        <StatCard label="Registered Voters"     value={voters.toLocaleString()}  icon={Vote}          color="green"  />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Age groups bar chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Population by Age Group</h3>
            <span className="text-xs text-gray-400">{totalResidents} total</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ageData} barSize={42}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(156,163,175,0.15)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', fontSize: 12 }}
                formatter={(val) => [val.toLocaleString(), 'Residents']}
              />
              <Bar dataKey="count" name="Residents" radius={[6, 6, 0, 0]}>
                {ageData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gender pie chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Gender Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={genderData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                {genderData.map((_, i) => <Cell key={i} fill={GENDER_COLORS[i]} />)}
              </Pie>
              <Legend formatter={(v) => <span style={{ fontSize: 12 }}>{v}</span>} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', fontSize: 12 }}
                formatter={(val) => [val.toLocaleString(), '']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{male.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Male</div>
            </div>
            <div className="text-center p-2 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
              <div className="text-lg font-bold text-pink-500">{female.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Female</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Purok bar chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Population by Purok</h3>
            {/* ✅ Always shows 7 since we fixed it to Purok 1–7 */}
            <span className="text-xs text-gray-400">7 puroks</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={purokData} layout="vertical" barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(156,163,175,0.15)" horizontal={false} />
              <XAxis type="number"   tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={65} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', fontSize: 12 }}
                formatter={(val) => [val.toLocaleString(), 'Residents']}
              />
              <Bar dataKey="count" name="Residents" fill="#3b82f6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Recent Activity</h3>
            <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full font-medium">Live</span>
          </div>
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-52">
            {(stats?.recentLogs || []).slice(0, 10).map((log) => (
              <div key={log.id} className="flex items-start gap-2.5">
                <div className={`w-6 h-6 ${actionColor(log.entity)} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  {actionIcon(log.action, log.entity)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-tight line-clamp-2">{log.description}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-xs text-gray-400">{log.user?.name || 'System'}</span>
                    <span className="text-gray-300 dark:text-gray-600">·</span>
                    <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            ))}
            {!stats?.recentLogs?.length && (
              <p className="text-xs text-gray-400 text-center py-6">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}