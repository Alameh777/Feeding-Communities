import { useState, useEffect } from 'react';
import { surplusApi } from '../../api/endpoints';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const CLAIM_BADGE = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  picked_up: 'bg-purple-100 text-purple-700',
  rejected:  'bg-red-100 text-red-600',
  cancelled: 'bg-gray-100 text-gray-500',
};

export default function NgoHistory() {
  const { user } = useAuthStore();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    surplusApi.myClaims()
      .then(res => setClaims(res.data.data || []))
      .catch(() => toast.error('Failed to load history.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? claims : claims.filter(c => c.status === filter);

  const totalKg = claims
    .filter(c => c.status === 'picked_up' && c.surplus_food?.unit === 'kg')
    .reduce((sum, c) => sum + parseFloat(c.quantity_requested || c.surplus_food?.quantity || 0), 0);

  const stats = [
    { label: 'Total Claims',  value: claims.length,                                        icon: '📦', color: 'text-blue-600',    bg: 'bg-blue-50'    },
    { label: 'Approved',      value: claims.filter(c => c.status === 'approved').length,   icon: '✅', color: 'text-green-600',   bg: 'bg-green-50'   },
    { label: 'Completed',     value: claims.filter(c => c.status === 'picked_up').length,  icon: '🎉', color: 'text-purple-600',  bg: 'bg-purple-50'  },
    { label: 'Food Rescued',  value: `${totalKg.toFixed(1)} kg`,                           icon: '♻️', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-6 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">NGO</p>
        <h1 className="text-2xl font-bold text-gray-900">Claims History</h1>
        {user?.ngo?.name && <p className="text-sm text-gray-500 mt-0.5">{user.ngo.name}</p>}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 fade-in-up stagger-${i + 1}`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b flex-wrap gap-3">
          <h2 className="font-bold text-gray-900">All Claims</h2>
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
            {['all', 'pending', 'approved', 'picked_up', 'rejected', 'cancelled'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  filter === s ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {s === 'picked_up' ? 'Completed' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-gray-500">
                {filter === 'all' ? 'No claims yet.' : `No ${filter === 'picked_up' ? 'completed' : filter} claims.`}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((claim, i) => (
                <div key={claim.id} className={`p-4 rounded-xl border bg-gray-50 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800">{claim.surplus_food?.title || 'Food item'}</p>
                      <p className="text-sm text-gray-500">{claim.surplus_food?.restaurant?.name}</p>
                      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-400">
                        {claim.quantity_requested && (
                          <span>Qty: {claim.quantity_requested} {claim.surplus_food?.unit}</span>
                        )}
                        {claim.claimed_at && (
                          <span>Claimed: {format(parseISO(claim.claimed_at), 'MMM d, yyyy HH:mm')}</span>
                        )}
                        {claim.picked_up_at && (
                          <span>Picked up: {format(parseISO(claim.picked_up_at), 'MMM d, yyyy')}</span>
                        )}
                      </div>
                      {claim.notes && (
                        <p className="text-xs text-gray-400 mt-1 italic">"{claim.notes}"</p>
                      )}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize flex-shrink-0 ${CLAIM_BADGE[claim.status] || 'bg-gray-100 text-gray-500'}`}>
                      {claim.status === 'picked_up' ? 'Completed' : claim.status}
                    </span>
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
