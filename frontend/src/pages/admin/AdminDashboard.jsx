import { useState, useEffect } from 'react';
import { adminApi } from '../../api/endpoints';
import { handleApiError } from '../../utils/formErrors';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState({ restaurants: [], ngos: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.dashboard(), adminApi.pendingApprovals()])
      .then(([s, p]) => { setStats(s.data.stats); setPending(p.data); })
      .catch(() => toast.error('Failed to load admin data.'))
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (userId) => {
    try {
      await adminApi.approveUser(userId);
      toast.success('User approved!');
      setPending(p => ({
        restaurants: p.restaurants.filter(r => r.id !== userId),
        ngos: p.ngos.filter(n => n.id !== userId),
      }));
    } catch (err) { handleApiError(err, 'Failed to approve.'); }
  };

  const handleReject = async (userId) => {
    try {
      await adminApi.rejectUser(userId);
      toast.success('User rejected.');
      setPending(p => ({
        restaurants: p.restaurants.filter(r => r.id !== userId),
        ngos: p.ngos.filter(n => n.id !== userId),
      }));
    } catch (err) { handleApiError(err, 'Failed to reject.'); }
  };

  const allPending = [...(pending.restaurants || []), ...(pending.ngos || [])];

  const statCards = stats ? [
    { label: 'Total Users',       value: stats.total_users,        icon: '👤', color: 'text-blue-600',    bg: 'bg-blue-50'    },
    { label: 'Restaurants',       value: stats.total_restaurants,  icon: '🍽️', color: 'text-orange-600',  bg: 'bg-orange-50'  },
    { label: 'NGOs',              value: stats.total_ngos,         icon: '🤝', color: 'text-purple-600',  bg: 'bg-purple-50'  },
    { label: 'Pending Approvals', value: stats.pending_approvals,  icon: '⏳', color: 'text-yellow-600',  bg: 'bg-yellow-50'  },
    { label: 'Active Surplus',    value: stats.active_surplus,     icon: '🥗', color: 'text-green-600',   bg: 'bg-green-50'   },
    { label: 'Total Claims',      value: stats.total_claims,       icon: '📦', color: 'text-teal-600',    bg: 'bg-teal-50'    },
    { label: 'Food Rescued (kg)', value: parseFloat(stats.food_rescued_kg || 0).toFixed(1), icon: '♻️', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Community Posts',   value: stats.community_posts,    icon: '💬', color: 'text-indigo-600',  bg: 'bg-indigo-50'  },
  ] : [];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Admin Panel</p>
        <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statCards.map((s, i) => (
            <div key={s.label} className={`${s.bg} rounded-2xl p-4 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pending Approvals */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-bold text-gray-900">Pending Approvals</h2>
          {allPending.length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2.5 py-1 rounded-full font-semibold">{allPending.length} waiting</span>
          )}
        </div>
        <div className="p-5">
          {loading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : allPending.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-2">✅</div>
              <p className="text-gray-500 font-medium">All caught up!</p>
              <p className="text-sm text-gray-400">No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {allPending.map((u, i) => (
                <div key={u.id} className={`flex items-start justify-between p-4 rounded-xl border bg-gray-50 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${u.role === 'restaurant' ? 'bg-orange-100' : 'bg-purple-100'}`}>
                      {u.role === 'restaurant' ? '🍽️' : '🤝'}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{u.name}</p>
                      <p className="text-sm text-gray-500">{u.email}</p>
                      {u.restaurant && <p className="text-xs text-gray-400 mt-0.5">🍽️ {u.restaurant.name} · {u.restaurant.type}</p>}
                      {u.ngo        && <p className="text-xs text-gray-400 mt-0.5">🤝 {u.ngo.name}</p>}
                      {u.address    && <p className="text-xs text-gray-400">📍 {u.address}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0 ml-3">
                    <button onClick={() => handleApprove(u.id)}
                      className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-700 transition hover:scale-105">
                      Approve
                    </button>
                    <button onClick={() => handleReject(u.id)}
                      className="bg-white text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-50 transition">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
