import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { surplusApi } from '../../api/endpoints';
import { handleApiError } from '../../utils/formErrors';
import useAuthStore from '../../store/authStore';
import SurplusMap from '../../components/map/SurplusMap';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const CLAIM_BADGE = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  picked_up: 'bg-purple-100 text-purple-700',
  rejected:  'bg-red-100 text-red-600',
  cancelled: 'bg-gray-100 text-gray-500',
};

export default function NgoDashboard() {
  const { user } = useAuthStore();
  const [surplus, setSurplus] = useState([]);
  const [claims, setClaims] = useState([]);
  const [view, setView] = useState('list');
  const [userLoc, setUserLoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {}
    );
    Promise.all([surplusApi.getAll({ per_page: 50 }), surplusApi.myClaims()])
      .then(([s, c]) => { setSurplus(s.data.data || []); setClaims(c.data.data || []); })
      .catch(() => toast.error('Failed to load.'))
      .finally(() => setLoading(false));
  }, []);

  const handleQuickClaim = async (item) => {
    setClaimingId(item.id);
    try {
      await surplusApi.claim(item.id, { quantity_requested: item.quantity });
      toast.success(`Claimed "${item.title}"! Awaiting restaurant approval.`);
      setSurplus(s => s.map(i => i.id === item.id ? { ...i, _claimed: true } : i));
    } catch (err) {
      handleApiError(err, 'Failed to claim.');
    } finally {
      setClaimingId(null);
    }
  };

  const stats = [
    { label: 'Available Food', value: surplus.length,                                       icon: '🥗', color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'My Claims',      value: claims.length,                                        icon: '📦', color: 'text-blue-600',  bg: 'bg-blue-50'  },
    { label: 'Approved',       value: claims.filter(c => c.status === 'approved').length,   icon: '✅', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Completed',      value: claims.filter(c => c.status === 'picked_up').length,  icon: '🎉', color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">NGO Dashboard</p>
        <h1 className="text-2xl font-bold text-gray-900">{user?.ngo?.name || user?.name}</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 fade-in-up stagger-${i + 1}`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Available Food */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Available Surplus Food</h2>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {['list', 'map'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize ${
                  view === v ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>{v}</button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : view === 'map' ? (
            <SurplusMap items={surplus} userLocation={userLoc} center={userLoc ? [userLoc.lat, userLoc.lng] : undefined} />
          ) : surplus.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">🍽️</div>
              <p className="text-gray-500">No surplus food available right now</p>
              <p className="text-sm text-gray-400">Check back soon!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {surplus.map((item, i) => (
                <div key={item.id} className={`flex items-center gap-4 p-4 rounded-xl border bg-gray-50 hover:bg-white hover:shadow-sm transition-all fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                    {item.image
                      ? <img src={`http://localhost:8000/storage/${item.image}`} className="w-full h-full object-cover rounded-xl" alt="" />
                      : '🥗'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{item.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.restaurant?.name} · {item.quantity} {item.unit}
                    </p>
                    {item.expiry_time && (
                      <p className="text-xs text-red-500 mt-0.5">
                        Expires {format(parseISO(item.expiry_time), 'MMM d, HH:mm')}
                      </p>
                    )}
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {item.is_halal       && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Halal</span>}
                      {item.is_vegetarian  && <span className="text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">Vegetarian</span>}
                      {item.is_vegan       && <span className="text-xs bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full">Vegan</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end flex-shrink-0">
                    {item._claimed ? (
                      <span className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-xl font-medium">Claimed ✓</span>
                    ) : (
                      <>
                        <button onClick={() => handleQuickClaim(item)} disabled={claimingId === item.id}
                          className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
                          {claimingId === item.id ? 'Claiming...' : 'Quick Claim'}
                        </button>
                        <Link to={`/surplus/${item.id}`} className="text-xs text-gray-400 hover:text-gray-600 hover:underline">
                          Details →
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* My Claims */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-bold text-gray-900">My Claims</h2>
        </div>
        <div className="p-5">
          {claims.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-gray-400 text-sm">No claims yet. Browse and claim food above!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {claims.map((claim, i) => (
                <div key={claim.id} className={`flex items-center justify-between p-3.5 rounded-xl border bg-gray-50 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{claim.surplus_food?.title}</p>
                    <p className="text-xs text-gray-500">{claim.surplus_food?.restaurant?.name}</p>
                    {claim.claimed_at && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        Claimed {format(parseISO(claim.claimed_at), 'MMM d, HH:mm')}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${CLAIM_BADGE[claim.status] || 'bg-gray-100 text-gray-500'}`}>
                    {claim.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
