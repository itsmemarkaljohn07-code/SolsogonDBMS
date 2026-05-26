import { useEffect, useState } from 'react';
import { Phone, Calendar, Building2, Star, ChevronDown, ChevronUp, Users, Shield } from 'lucide-react';
import api from '../utils/api';
import { format } from 'date-fns';

// ── Position hierarchy for sorting ────────────────────────
const BRGY_ORDER = [
  'Punong Barangay (Kapitan)',
  'Barangay Kagawad',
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

const SK_ORDER = [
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

const positionRank = (pos, list) => {
  const idx = list.indexOf(pos);
  return idx === -1 ? 999 : idx;
};

// ── Color per position ─────────────────────────────────────
const BRGY_COLORS = {
  'Punong Barangay (Kapitan)': { bg: 'bg-blue-600', border: 'border-blue-400', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  'Barangay Kagawad':           { bg: 'bg-emerald-600', border: 'border-emerald-400', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' },
  'Barangay Secretary':         { bg: 'bg-violet-600', border: 'border-violet-400', badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300' },
  'Barangay Treasurer':         { bg: 'bg-rose-600', border: 'border-rose-400', badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300' },
};
const SK_COLORS = {
  'SK Chairperson': { bg: 'bg-amber-500', border: 'border-amber-400', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  'SK Kagawad':     { bg: 'bg-teal-600', border: 'border-teal-400', badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300' },
};
const DEFAULT_BRGY  = { bg: 'bg-slate-600', border: 'border-slate-400', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
const DEFAULT_SK    = { bg: 'bg-amber-700', border: 'border-amber-500', badge: 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300' };

const getColors = (pos, type) =>
  type === 'brgy'
    ? (BRGY_COLORS[pos] || DEFAULT_BRGY)
    : (SK_COLORS[pos]   || DEFAULT_SK);

// ── Avatar/Card ────────────────────────────────────────────
const OfficialCard = ({ resident, type, size = 'normal' }) => {
  const position = type === 'brgy' ? resident.barangayPosition : resident.skPosition;
  const colors = getColors(position, type);
  const initials = resident.fullName
    ? resident.fullName.split(' ').filter(n => !/^(Hon\.|Mr\.|Mrs\.|Ms\.|Dr\.)$/i.test(n)).map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const isLarge = size === 'large';
  const avatarSize = isLarge ? 'w-20 h-20 text-2xl' : 'w-14 h-14 text-base';
  const borderSize = isLarge ? 'border-[3px]' : 'border-2';

  const termStart = resident.termStart ? format(new Date(resident.termStart), 'MMM yyyy') : null;
  const termEnd   = resident.termEnd   ? format(new Date(resident.termEnd),   'MMM yyyy') : null;

  return (
    <div className={`group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 hover:shadow-lg hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-200 ${isLarge ? 'p-6' : 'p-4'} text-center`}>

      {/* Avatar */}
      <div className="flex justify-center mb-3">
        {resident.photoUrl ? (
          <img
            src={resident.photoUrl.startsWith('/uploads/') ? `http://localhost:5000${resident.photoUrl}` : resident.photoUrl}
            alt={resident.fullName}
            className={`${avatarSize} rounded-full object-cover ${borderSize} ${colors.border} shadow-sm`}
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          />
        ) : null}
        <div className={`${avatarSize} ${colors.bg} rounded-full flex items-center justify-center text-white font-bold ${borderSize} border-white dark:border-gray-800 shadow-sm ${resident.photoUrl ? 'hidden' : 'flex'}`}>
          {initials}
        </div>
      </div>

      {/* Name */}
      <p className={`font-bold text-gray-900 dark:text-white leading-tight mb-1 ${isLarge ? 'text-sm' : 'text-xs'}`}>
        {resident.fullName}
      </p>

      {/* Position badge */}
      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${colors.badge} mb-2`}>
        {position}
      </span>

      {/* Meta */}
      <div className="space-y-1">
        {resident.contactNumber && (
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
            <Phone size={9} /> {resident.contactNumber}
          </p>
        )}
        {termStart && termEnd && (
          <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
            <Calendar size={9} /> {termStart} – {termEnd}
          </p>
        )}
      </div>
    </div>
  );
};

// ── Section Header ─────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, subtitle, color, count }) => (
  <div className={`flex items-center gap-3 mb-5 pb-4 border-b border-gray-100 dark:border-gray-800`}>
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={16} className="text-white" />
    </div>
    <div className="flex-1">
      <h2 className="text-base font-bold text-gray-900 dark:text-white">{title}</h2>
      <p className="text-xs text-gray-400">{subtitle}</p>
    </div>
    <span className="text-xs font-semibold text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">
      {count} {count === 1 ? 'official' : 'officials'}
    </span>
  </div>
);

// ── Connector line ─────────────────────────────────────────
const Connector = () => (
  <div className="flex justify-center my-2">
    <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
  </div>
);

// ── Empty state ────────────────────────────────────────────
const EmptyState = ({ type }) => (
  <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
    {type === 'brgy'
      ? <Building2 size={28} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
      : <Star size={28} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
    }
    <p className="text-sm font-medium text-gray-400">No {type === 'brgy' ? 'barangay officials' : 'SK members'} found</p>
    <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">
      Add residents with {type === 'brgy' ? 'Barangay Official' : 'SK Member'} classification in the Residents page
    </p>
  </div>
);

// ══════════════════════════════════════════════════════════
export default function OfficialsPage() {
  const [residents, setResidents]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showBrgyAll, setShowBrgyAll] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        // Fetch all residents with special roles
        const { data } = await api.get('/residents', { params: { limit: 1000 } });
        const all = data.residents || [];
        // Only those with special classification
        const officials = all.filter(r => r.residentRole === 'BARANGAY_OFFICIAL' || r.residentRole === 'SK_MEMBER');
        setResidents(officials);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  // ── Separate & sort ────────────────────────────────────
  const brgyOfficials = residents
    .filter(r => r.residentRole === 'BARANGAY_OFFICIAL')
    .sort((a, b) => positionRank(a.barangayPosition, BRGY_ORDER) - positionRank(b.barangayPosition, BRGY_ORDER));

  const skMembers = residents
    .filter(r => r.residentRole === 'SK_MEMBER')
    .sort((a, b) => positionRank(a.skPosition, SK_ORDER) - positionRank(b.skPosition, SK_ORDER));

  // ── Brgy grouping ──────────────────────────────────────
  const punong   = brgyOfficials.find(r => r.barangayPosition === 'Punong Barangay (Kapitan)');
  const kagawads = brgyOfficials.filter(r => r.barangayPosition === 'Barangay Kagawad');
  const brgySupport = brgyOfficials.filter(r =>
    r.barangayPosition !== 'Punong Barangay (Kapitan)' && r.barangayPosition !== 'Barangay Kagawad'
  );

  // ── SK grouping ────────────────────────────────────────
  const skChair   = skMembers.find(r => r.skPosition === 'SK Chairperson');
  const skKagawad = skMembers.filter(r => r.skPosition === 'SK Kagawad');
  const skSupport = skMembers.filter(r => r.skPosition !== 'SK Chairperson' && r.skPosition !== 'SK Kagawad');

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <div className="animate-spin w-7 h-7 border-[3px] border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadein">

      {/* ── Page Header ── */}
      <div className="flex items-center justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Officials & Org Chart</h1>
          <p className="page-subtitle">Auto-populated from resident classifications</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
          <Users size={13} className="text-blue-500" />
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            {residents.length} total officials
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          BARANGAY OFFICIALS ORG CHART
      ══════════════════════════════════════════ */}
      <div className="card p-6">
        <SectionHeader
          icon={Shield}
          title="Barangay Officials"
          subtitle="Elected and appointed barangay officials"
          color="bg-blue-600"
          count={brgyOfficials.length}
        />

        {brgyOfficials.length === 0 ? (
          <EmptyState type="brgy" />
        ) : (
          <div className="space-y-2">

            {/* Punong Barangay — top center */}
            {punong && (
              <div className="flex justify-center">
                <div className="w-56">
                  <OfficialCard resident={punong} type="brgy" size="large" />
                </div>
              </div>
            )}

            {/* Connector */}
            {punong && kagawads.length > 0 && <Connector />}

            {/* Horizontal bar above Kagawads */}
            {kagawads.length > 1 && (
              <div className="flex justify-center mb-1">
                <div className="h-px bg-gray-200 dark:bg-gray-700" style={{ width: `${Math.min(kagawads.length * 120, 800)}px` }} />
              </div>
            )}

            {/* Kagawads */}
            {kagawads.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                {kagawads.map(r => (
                  <OfficialCard key={r.id} resident={r} type="brgy" />
                ))}
              </div>
            )}

            {/* Support Officials toggle */}
            {brgySupport.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setShowBrgyAll(!showBrgyAll)}
                  className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors mb-3"
                >
                  {showBrgyAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {showBrgyAll ? 'Hide' : 'Show'} support officials ({brgySupport.length})
                </button>

                {showBrgyAll && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 animate-fadein">
                    {brgySupport.map(r => (
                      <OfficialCard key={r.id} resident={r} type="brgy" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════
          SK ORGANIZATIONAL CHART
      ══════════════════════════════════════════ */}
      <div className="card p-6">
        <SectionHeader
          icon={Star}
          title="Sangguniang Kabataan (SK)"
          subtitle="Youth council organizational chart"
          color="bg-amber-500"
          count={skMembers.length}
        />

        {skMembers.length === 0 ? (
          <EmptyState type="sk" />
        ) : (
          <div className="space-y-2">

            {/* SK Chairperson — top center */}
            {skChair && (
              <div className="flex justify-center">
                <div className="w-56">
                  <OfficialCard resident={skChair} type="sk" size="large" />
                </div>
              </div>
            )}

            {/* Connector */}
            {skChair && skKagawad.length > 0 && <Connector />}

            {/* SK Kagawads */}
            {skKagawad.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {skKagawad.map(r => (
                  <OfficialCard key={r.id} resident={r} type="sk" />
                ))}
              </div>
            )}

            {/* SK Support officers */}
            {skSupport.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">Officers</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {skSupport.map(r => (
                    <OfficialCard key={r.id} resident={r} type="sk" />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Info note */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800">
        <Building2 size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-blue-600 dark:text-blue-400">
          This chart is automatically updated when residents are classified as <strong>Barangay Official</strong> or <strong>SK Member</strong> in the Residents page. To add or remove officials, update their classification there.
        </p>
      </div>

    </div>
  );
}