import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { surplusApi, predictionApi } from '../../api/endpoints';
import { handleApiError } from '../../utils/formErrors';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const STATUS_BADGE = {
  available: 'bg-green-100 text-green-700',
  claimed:   'bg-blue-100 text-blue-700',
  picked_up: 'bg-purple-100 text-purple-700',
  cancelled: 'bg-gray-100 text-gray-500',
  expired:   'bg-red-100 text-red-500',
};
const CLAIM_BADGE = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  picked_up: 'bg-purple-100 text-purple-700',
  rejected:  'bg-red-100 text-red-600',
};

export default function RestaurantDashboard() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [claims, setClaims] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [targetDate, setTargetDate] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([surplusApi.restaurantListings(), surplusApi.restaurantClaims()])
      .then(([l, c]) => {
        setListings(l.data.data || []);
        setClaims(c.data.data || []);
      })
      .catch(() => toast.error('Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRespond = async (claimId, status) => {
    try {
      await surplusApi.respondToClaim(claimId, { status });
      setClaims(cs => cs.map(c => c.id === claimId ? { ...c, status } : c));
      toast.success(`Claim ${status}.`);
    } catch (err) { handleApiError(err, 'Failed to respond.'); }
  };

  const handlePickedUp = async (claimId) => {
    try {
      await surplusApi.markPickedUp(claimId);
      setClaims(cs => cs.map(c => c.id === claimId ? { ...c, status: 'picked_up' } : c));
      toast.success('Marked as picked up!');
    } catch (err) { handleApiError(err, 'Failed to update.'); }
  };

  const handleCancelListing = async (id) => {
    try {
      await surplusApi.delete(id);
      setListings(ls => ls.map(l => l.id === id ? { ...l, status: 'cancelled' } : l));
      toast.success('Listing cancelled.');
    } catch (err) { handleApiError(err, 'Failed to cancel.'); }
  };

  const generatePrediction = async () => {
    if (!targetDate) { toast.error('Please select a date first.'); return; }
    setPredicting(true);
    try {
      const res = await predictionApi.generate({ target_date: targetDate });
      setPrediction(res.data.prediction);
      toast.success('Prediction ready!');
    } catch (err) { handleApiError(err, 'Prediction failed. Make sure Grok API key is set.'); }
    finally { setPredicting(false); }
  };

  const pendingClaims  = claims.filter(c => c.status === 'pending');
  const approvedClaims = claims.filter(c => c.status === 'approved');
  const activeListings = listings.filter(l => l.status === 'available');

  const stats = [
    { label: 'Active Listings', value: activeListings.length, color: 'text-green-600', bg: 'bg-green-50', icon: '🥗' },
    { label: 'Pending Claims',  value: pendingClaims.length,  color: 'text-amber-600',  bg: 'bg-amber-50',  icon: '⏳' },
    { label: 'Approved',        value: approvedClaims.length, color: 'text-blue-600',  bg: 'bg-blue-50',  icon: '✅' },
    { label: 'Completed',       value: claims.filter(c => c.status === 'picked_up').length, color: 'text-purple-600', bg: 'bg-purple-50', icon: '🎉' },
  ];

  const TABS = [
    { id: 'listings',   label: 'My Listings',    badge: activeListings.length },
    { id: 'claims',     label: 'Claims',          badge: pendingClaims.length },
    { id: 'prediction', label: 'AI Prediction',   badge: null },
  ];

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Restaurant</p>
          <h1 className="text-2xl font-bold text-gray-900">{user?.restaurant?.name || user?.name}</h1>
        </div>
        <Link to="/restaurant/post-surplus"
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-105 shadow-sm">
          <span className="text-lg">+</span> Post Surplus
        </Link>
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

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="flex border-b">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-3.5 text-sm font-semibold transition-all relative ${
                tab === t.id ? 'text-green-700 bg-green-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}>
              {t.label}
              {t.badge > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{t.badge}</span>
              )}
              {tab === t.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600" />}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* Listings Tab */}
          {tab === 'listings' && (
            <div className="space-y-3">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)
              ) : listings.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-5xl mb-3">🥗</div>
                  <p className="text-gray-500 font-medium">No listings yet</p>
                  <p className="text-sm text-gray-400 mb-4">Post your first surplus food item</p>
                  <Link to="/restaurant/post-surplus" className="inline-block bg-green-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition">
                    Post Surplus Food
                  </Link>
                </div>
              ) : (
                listings.map((item, i) => (
                  <div key={item.id} className={`flex items-center gap-4 p-4 rounded-xl border bg-gray-50 hover:bg-white transition-all fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🥗</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">{item.title}</p>
                      <p className="text-xs text-gray-500">
                        {item.quantity} {item.unit}
                        {item.expiry_time && ` · Expires ${format(parseISO(item.expiry_time), 'MMM d, HH:mm')}`}
                        {item.claims_count > 0 && ` · ${item.claims_count} claim(s)`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_BADGE[item.status] || 'bg-gray-100 text-gray-500'}`}>
                        {item.status}
                      </span>
                      {item.status === 'available' && (
                        <button onClick={() => handleCancelListing(item.id)}
                          className="text-xs text-red-500 hover:text-red-700 hover:underline transition">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Claims Tab */}
          {tab === 'claims' && (
            <div className="space-y-5">
              {pendingClaims.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Needs Your Response</h3>
                  <div className="space-y-3">
                    {pendingClaims.map((claim, i) => (
                      <div key={claim.id} className={`bg-amber-50 border border-amber-200 rounded-xl p-4 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-gray-800">{claim.surplus_food?.title}</p>
                            <p className="text-sm text-gray-500 mt-0.5">
                              {claim.user?.name} · <span className="capitalize">{claim.claimer_type}</span>
                            </p>
                            {claim.notes && <p className="text-xs text-gray-400 mt-1 italic">"{claim.notes}"</p>}
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button onClick={() => handleRespond(claim.id, 'approved')}
                              className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-700 transition">
                              Approve
                            </button>
                            <button onClick={() => handleRespond(claim.id, 'rejected')}
                              className="bg-white text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-50 transition">
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {approvedClaims.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Awaiting Pickup</h3>
                  <div className="space-y-3">
                    {approvedClaims.map((claim, i) => (
                      <div key={claim.id} className={`bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                        <div>
                          <p className="font-semibold text-gray-800">{claim.surplus_food?.title}</p>
                          <p className="text-sm text-gray-500">{claim.user?.name}</p>
                        </div>
                        <button onClick={() => handlePickedUp(claim.id)}
                          className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                          Picked Up ✓
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {claims.filter(c => c.status === 'picked_up').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Completed</h3>
                  <div className="space-y-2">
                    {claims.filter(c => c.status === 'picked_up').map(claim => (
                      <div key={claim.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border">
                        <div>
                          <p className="font-medium text-gray-700 text-sm">{claim.surplus_food?.title}</p>
                          <p className="text-xs text-gray-400">{claim.user?.name}</p>
                        </div>
                        <span className="text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full font-medium">Completed</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {claims.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-5xl mb-3">📭</div>
                  <p className="text-gray-500">No claims yet</p>
                  <p className="text-sm text-gray-400">Claims will appear here when people request your food</p>
                </div>
              )}
            </div>
          )}

          {/* AI Prediction Tab */}
          {tab === 'prediction' && (
            <div className="scale-in">
              <div className="max-w-md">
                <h3 className="font-semibold text-gray-800 mb-1">Predict Your Surplus</h3>
                <p className="text-sm text-gray-500 mb-4">AI analyzes your history to predict what surplus you'll have on a specific date.</p>
                <div className="flex gap-3">
                  <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="flex-1 border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                  <button onClick={generatePrediction} disabled={predicting}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-60 hover:scale-105">
                    {predicting ? 'Thinking...' : '🤖 Predict'}
                  </button>
                </div>
              </div>

              {prediction && (
                <div className="mt-6 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-5 border border-purple-200 scale-in">
                  <p className="font-bold text-purple-800 mb-3">Prediction for {prediction.predicted_date}</p>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'Food Type',      value: prediction.food_type },
                      { label: 'Est. Quantity',  value: `${prediction.predicted_quantity} portions` },
                      { label: 'Confidence',     value: `${prediction.confidence}%` },
                    ].map(item => (
                      <div key={item.label} className="bg-white rounded-xl p-3 text-center">
                        <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                        <p className="font-bold text-gray-800">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  {prediction.reasoning && (
                    <p className="text-xs text-gray-500 mt-3 italic leading-relaxed">{prediction.reasoning}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
