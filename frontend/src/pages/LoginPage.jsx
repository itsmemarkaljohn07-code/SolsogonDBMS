import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, MapPin, Sun, Moon, Users, Home } from 'lucide-react';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [stats, setStats] = useState({ residents: null, households: null });
  const [statsLoading, setStatsLoading] = useState(true);

  // Fetch public stats from backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/public/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        // fallback: leave as null, will show dashes
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(form.email, form.password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error);
    }
  };

  const light = !darkMode;

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${light ? 'bg-slate-100' : 'bg-gray-950'}`}>

      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden">
        <div className={`absolute inset-0 ${light
          ? 'bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800'
          : 'bg-gradient-to-br from-blue-900 via-indigo-950 to-gray-950'}`}
        />
        {/* Dot pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)`,
            backgroundSize: '28px 28px'
          }}
        />
        {/* Glowing orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-48 h-48 bg-indigo-400/25 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-md">
                <img src="/logo.png" alt="Logo" className="w-20 h-20 object-contain" />
              </div>
              <span className="text-white font-bold text-xl tracking-wide">Solsogon DMS</span>
            </div>

          {/* Hero text */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <MapPin className="w-4 h-4 text-blue-300" />
              <span className="text-blue-200 text-sm font-medium tracking-widest uppercase">Barangay Solsogon</span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4">
              Serving the<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">
                Community
              </span>
              <br />Better
            </h1>
            <p className="text-blue-100/70 text-sm leading-relaxed max-w-xs">
              A modern, integrated data management system for efficient barangay governance and community service.
            </p>
          </div>

          {/* Live Stats - only Residents and Households */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/15">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-blue-300" />
                <span className="text-xs text-blue-200 font-medium uppercase tracking-wider">Residents</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {statsLoading ? '...' : stats.residents !== null ? stats.residents.toLocaleString() : '—'}
              </div>
              <div className="text-xs text-blue-200/60 mt-0.5">registered</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/15">
              <div className="flex items-center gap-2 mb-1">
                <Home className="w-4 h-4 text-blue-300" />
                <span className="text-xs text-blue-200 font-medium uppercase tracking-wider">Households</span>
              </div>
              <div className="text-2xl font-bold text-white">
                {statsLoading ? '...' : stats.households !== null ? stats.households.toLocaleString() : '—'}
              </div>
              <div className="text-xs text-blue-200/60 mt-0.5">recorded</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">

        {/* Dark/Light mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`absolute top-5 right-5 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 border
            ${light
              ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm'
              : 'bg-white/10 border-white/10 text-gray-300 hover:bg-white/15'}`}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="w-full max-w-sm animate-fadein">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-10 h-10 bg-white-600 rounded-xl flex items-center justify-center">
              <img src="/logo.png" alt="Logo" className="w-8 h-8 object-contain" />
            </div>
            <span className={`font-bold text-xl ${light ? 'text-slate-800' : 'text-white'}`}>Solsogon DMS</span>
          </div>

          <div className="mb-7">
            <h2 className={`text-2xl font-bold mb-1.5 ${light ? 'text-slate-800' : 'text-white'}`}>Welcome back</h2>
            <p className={`text-sm ${light ? 'text-slate-500' : 'text-gray-400'}`}>Sign in to access the barangay management system</p>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className={`block text-xs font-semibold mb-1.5 uppercase tracking-wider ${light ? 'text-slate-500' : 'text-gray-400'}`}>
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your Email"
                required
                className={`w-full px-4 py-2.5 rounded-xl text-sm border transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${light
                    ? 'bg-white border-slate-200 text-slate-800 placeholder:text-slate-300 shadow-sm'
                    : 'bg-white/5 border-white/10 text-white placeholder:text-gray-600'}`}
              />
            </div>

            {/* Password */}
            <div>
              <label className={`block text-xs font-semibold mb-1.5 uppercase tracking-wider ${light ? 'text-slate-500' : 'text-gray-400'}`}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className={`w-full px-4 py-2.5 pr-11 rounded-xl text-sm border transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${light
                      ? 'bg-white border-slate-200 text-slate-800 placeholder:text-slate-300 shadow-sm'
                      : 'bg-white/5 border-white/10 text-white placeholder:text-gray-600'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${light ? 'text-slate-400 hover:text-slate-600' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Sign In Button - full width matching textboxes */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-blue-600/20"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          <p className={`text-center text-xs mt-5 ${light ? 'text-slate-400' : 'text-gray-600'}`}>
            © {new Date().getFullYear()} Barangay Solsogon. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}