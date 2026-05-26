import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Home, UserCog, FileText,
  AlertTriangle, MessageSquare, BarChart3, ScrollText,
  ChevronLeft, ChevronRight, X
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, exact: true },
  { label: 'Residents', path: '/residents', icon: Users },
  { label: 'Households', path: '/households', icon: Home },
  { label: 'Officials', path: '/officials', icon: UserCog },
  { label: 'Documents', path: '/documents', icon: FileText },
  { label: 'Incidents', path: '/incidents', icon: AlertTriangle },
  { label: 'Complaints', path: '/complaints', icon: MessageSquare },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Activity Logs', path: '/logs', icon: ScrollText },
];

// Logo with white circle background — visible in both light and dark mode
const BrgyLogo = ({ size = 44 }) => (
  <div
    className="flex-shrink-0 rounded-full shadow-md"
    style={{ width: size, height: size, background: 'white', padding: 0 }}
  >
    <img
      src="/logo.png"
      alt="Solsogon Logo"
      style={{ width: size, height: size }}
      className="rounded-full object-contain"
      onError={e => {
        e.target.style.display = 'none';
        e.target.parentNode.innerHTML = `<span style="font-size:${size * 0.4}px;font-weight:bold;color:#1d4ed8">S</span>`;
      }}
    />
  </div>
);

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const location = useLocation();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`flex items-center border-b border-gray-100 dark:border-gray-800 transition-all duration-300 ${
        collapsed ? 'justify-center h-16 px-2' : 'gap-3 h-20 px-4'
      }`}>
        <BrgyLogo size={collapsed ? 36 : 48} />
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-display font-extrabold text-lg leading-tight text-gray-900 dark:text-white whitespace-nowrap tracking-tight">
              Solsogon DMS
            </div>
            <div className="text-xs text-gray-400 whitespace-nowrap mt-0.5">Barangay System</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-gray-200'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon
                className={`flex-shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`}
                size={18}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse button - desktop only */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 hidden lg:block">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${collapsed ? 'justify-center' : ''}`}
        >
          {collapsed ? <ChevronRight size={14} /> : <><ChevronLeft size={14} /><span>Collapse</span></>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 flex-shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 bg-white dark:bg-gray-900 shadow-xl flex flex-col animate-fadein">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}