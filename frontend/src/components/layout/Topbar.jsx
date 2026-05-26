import { Menu, Sun, Moon, Bell, LogOut, User, ChevronDown, Users, FileText, AlertTriangle, MessageSquare, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import api from '../../utils/api';

const notifIcon = (entity) => {
  if (entity === 'Resident') return <Users size={13} className="text-blue-500" />;
  if (entity === 'DocumentRequest') return <FileText size={13} className="text-purple-500" />;
  if (entity === 'Incident') return <AlertTriangle size={13} className="text-red-500" />;
  if (entity === 'Complaint') return <MessageSquare size={13} className="text-amber-500" />;
  return <Bell size={13} className="text-gray-400" />;
};

const notifBg = (entity) => {
  if (entity === 'Resident') return 'bg-blue-100 dark:bg-blue-900/30';
  if (entity === 'DocumentRequest') return 'bg-purple-100 dark:bg-purple-900/30';
  if (entity === 'Incident') return 'bg-red-100 dark:bg-red-900/30';
  if (entity === 'Complaint') return 'bg-amber-100 dark:bg-amber-900/30';
  return 'bg-gray-100 dark:bg-gray-800';
};

// Only show notifications for these important entities
const NOTIF_ENTITIES = ['Resident', 'DocumentRequest', 'Incident', 'Complaint'];

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [readIds, setReadIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('readNotifIds') || '[]')); }
    catch { return new Set(); }
  });
  const notifRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await api.get('/logs?limit=20');
      const logs = (data.logs || data || [])
        .filter(log => NOTIF_ENTITIES.includes(log.entity) && log.action === 'CREATE');
      setNotifications(logs);
      const unread = logs.filter(l => !readIds.has(l.id)).length;
      setUnreadCount(unread);
    } catch (e) {
      console.error('Notif fetch error:', e);
    }
  }, [readIds]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Close notif panel on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => {
    const allIds = new Set(notifications.map(n => n.id));
    setReadIds(allIds);
    setUnreadCount(0);
    try { localStorage.setItem('readNotifIds', JSON.stringify([...allIds])); } catch {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
          <span className="font-semibold text-primary-600 dark:text-primary-400">Barangay Solsogon</span>
          <span>•</span>
          <span>Local Government Unit</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white font-bold" style={{ fontSize: 9 }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden animate-fadein">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">Notifications</h3>
                  {unreadCount > 0 && (
                    <p className="text-xs text-gray-400">{unreadCount} unread</p>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell size={24} className="text-gray-200 dark:text-gray-700 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">No notifications yet</p>
                  </div>
                ) : notifications.map((notif) => {
                  const isUnread = !readIds.has(notif.id);
                  return (
                    <div key={notif.id} className={`flex items-start gap-3 px-4 py-3 transition-colors ${isUnread ? 'bg-primary-50/50 dark:bg-primary-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${notifBg(notif.entity)}`}>
                        {notifIcon(notif.entity)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-snug ${isUnread ? 'font-semibold text-gray-800 dark:text-gray-200' : 'text-gray-600 dark:text-gray-400'}`}>
                          {notif.description}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                          </span>
                          {isUnread && <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-400 text-center">Showing latest {notifications.length} events</p>
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <User size={14} className="text-white" />
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200 leading-none">{user?.name}</div>
              <div className="text-xs text-gray-400 leading-none mt-0.5">{user?.role}</div>
            </div>
            <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 z-20 overflow-hidden animate-fadein">
                <div className="p-3 border-b border-gray-100 dark:border-gray-800">
                  <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">{user?.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{user?.email}</div>
                  <span className="badge badge-blue mt-1">{user?.role}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut size={14} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}