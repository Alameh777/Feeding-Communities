import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { surplusApi, notificationApi } from '../../api/endpoints';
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

export default function UserDashboard() {
  const { user } = useAuthStore();
  const [recentSurplus, setRecentSurplus] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      surplusApi.getAll({ per_page: 6 }),
      surplusApi.myClaims(),
      notificationApi.unreadCount(),
    ]).then(([s, c, n]) => {
      setRecentSurplus(s.data.data || []);
      setMyClaims(c.data.data || []);
      setUnreadCount(n.data.count || 0);
    }).catch(() => toast.error('Failed to load dashboard.')).finally(() => setLoading(false));
  }, []);

  const quickActions = [
    { label: 'Browse Food',    icon: '🥗', to: '/surplus',        color: 'from-green-400 to-emerald-500',  desc: 'Find food near you' },
    { label: 'Fridge AI',      icon: '🤖', to: '/fridge',         color: 'from-violet-400 to-purple-500',  desc: 'Cook with what you have' },
    { label: 'Community',      icon: '💬', to: '/community',      color: 'from-blue-400 to-indigo-500',    desc: 'Share & connect' },
    { label: 'Recipes',        icon: '📖', to: '/recipes',        color: 'from-orange-400 to-amber-500',   desc: 'Discover recipes' },
  ];

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">Welcome back</p>
        <h1 className="text-2xl font-bold text-gray-900">{user?.name} 👋</h1>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'My Claims',      value: myClaims.length,   icon: '🥡', color: 'text-green-600',  bg: 'bg-green-50'  },
          { label: 'Notifications',  value: unreadCount,       icon: '🔔', color: 'text-amber-600',   bg: 'bg-amber-50'   },
          { label: 'Approved',       value: myClaims.filter(c => c.status === 'approved').length, icon: '✅', color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map((s, i) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 fade-in-up stagger-${i + 1}`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <Link key={action.label} to={action.to}
            className={`bg-gradient-to-br ${action.color} rounded-2xl p-4 text-white hover:scale-105 transition-transform fade-in-up stagger-${i + 1} shadow-sm`}>
            <div className="text-3xl mb-2">{action.icon}</div>
            <p className="font-bold text-sm">{action.label}</p>
            <p className="text-xs opacity-80 mt-0.5">{action.desc}</p>
          </Link>
        ))}
      </div>

      {/* Nearby Food + Claims */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Nearby Food */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-bold text-gray-900 text-sm">Nearby Surplus Food</h2>
            <Link to="/surplus" className="text-xs text-green-600 font-semibold hover:underline">View all →</Link>
          </div>
          <div className="p-4 space-y-2">
            {loading ? (
              [...Array(3)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)
            ) : recentSurplus.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-400 text-sm">No food available right now</p>
                <p className="text-xs text-gray-300 mt-1">Check back soon!</p>
              </div>
            ) : recentSurplus.map((item, i) => (
              <Link key={item.id} to={`/surplus/${item.id}`}
                className={`flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-lg flex-shrink-0">🥗</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.restaurant?.name} · {item.quantity} {item.unit}</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex-shrink-0 font-medium">Free</span>
              </Link>
            ))}
          </div>
        </div>

        {/* My Claims */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="font-bold text-gray-900 text-sm">My Claims</h2>
          </div>
          <div className="p-4 space-y-2">
            {loading ? (
              [...Array(3)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)
            ) : myClaims.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">📭</div>
                <p className="text-gray-400 text-sm">No claims yet</p>
                <Link to="/surplus" className="text-xs text-green-600 font-semibold hover:underline mt-1 inline-block">
                  Browse food →
                </Link>
              </div>
            ) : myClaims.slice(0, 5).map((claim, i) => (
              <div key={claim.id} className={`flex items-center justify-between p-3 rounded-xl bg-gray-50 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-800 text-sm truncate">{claim.surplus_food?.title}</p>
                  <p className="text-xs text-gray-500">{claim.surplus_food?.restaurant?.name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize flex-shrink-0 ml-2 ${CLAIM_BADGE[claim.status] || ''}`}>
                  {claim.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fridge AI Banner */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl p-5 text-white fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Try Fridge AI 🤖</h2>
            <p className="text-purple-200 text-sm mt-0.5">Tell us what's in your fridge — get personalized recipes instantly!</p>
          </div>
          <Link to="/fridge" className="bg-white text-purple-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-purple-50 transition flex-shrink-0">
            Try Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
