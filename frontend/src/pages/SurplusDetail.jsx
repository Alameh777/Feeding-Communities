import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { surplusApi } from '../api/endpoints';
import useAuthStore from '../store/authStore';
import SurplusMap from '../components/map/SurplusMap';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

export default function SurplusDetail() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [notes, setNotes] = useState('');
  const [qty, setQty] = useState('');
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    surplusApi.getOne(id)
      .then(r => {
        setItem(r.data);
        setQty(String(r.data.quantity || ''));
      })
      .catch(() => { toast.error('Item not found.'); navigate('/surplus'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleClaim = async () => {
    if (!user) { navigate('/login'); return; }
    setClaiming(true);
    try {
      await surplusApi.claim(id, {
        quantity_requested: parseFloat(qty) || undefined,
        notes: notes || undefined,
      });
      toast.success('Claim submitted! Awaiting restaurant approval.');
      setClaimed(true);
      setItem(i => ({ ...i, status: 'claimed' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to claim.');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!item) return null;

  const canClaim = !claimed && item.status === 'available' && user && user.role !== 'restaurant' && user.role !== 'admin';

  return (
    <div className="max-w-3xl mx-auto fade-in">
      <button onClick={() => navigate(-1)}
        className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1 group">
        <span className="group-hover:-translate-x-0.5 transition">←</span> Back
      </button>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {item.image ? (
          <img src={`http://localhost:8000/storage/${item.image}`} alt={item.title}
            className="w-full h-64 object-cover" />
        ) : (
          <div className="w-full h-48 bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center text-7xl">
            🥗
          </div>
        )}

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 leading-tight">{item.title}</h1>
              <p className="text-gray-500 mt-0.5">{item.restaurant?.name}</p>
            </div>
            <span className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium capitalize ${
              item.status === 'available' ? 'bg-green-100 text-green-700' :
              item.status === 'claimed'   ? 'bg-yellow-100 text-yellow-700' :
              item.status === 'picked_up' ? 'bg-purple-100 text-purple-700' :
              'bg-gray-100 text-gray-600'
            }`}>
              {item.status?.replace('_', ' ')}
            </span>
          </div>

          {item.description && (
            <p className="text-gray-600 leading-relaxed">{item.description}</p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-0.5">Quantity</p>
              <p className="font-semibold text-gray-800">{item.quantity} {item.unit}</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-0.5">Expires</p>
              <p className="font-semibold text-red-600 text-sm">
                {item.expiry_time ? format(parseISO(item.expiry_time), 'MMM d, HH:mm') : '—'}
              </p>
            </div>
            {item.pickup_from && (
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-0.5">Pickup Window</p>
                <p className="font-semibold text-blue-700 text-sm">
                  {format(parseISO(item.pickup_from), 'HH:mm')}–{format(parseISO(item.pickup_until), 'HH:mm')}
                </p>
              </div>
            )}
            {item.food_type && (
              <div className="bg-orange-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-0.5">Type</p>
                <p className="font-semibold text-orange-700 capitalize">{item.food_type}</p>
              </div>
            )}
          </div>

          {(item.is_halal || item.is_vegetarian || item.is_vegan) && (
            <div className="flex gap-2 flex-wrap">
              {item.is_halal      && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">Halal</span>}
              {item.is_vegetarian && <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">Vegetarian</span>}
              {item.is_vegan      && <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">Vegan</span>}
            </div>
          )}

          <div>
            <h3 className="font-semibold text-gray-700 mb-2 text-sm">Pickup Location</h3>
            {item.lat && item.lng ? (
              <SurplusMap items={[item]} center={[item.lat, item.lng]} />
            ) : (
              <div className="bg-gray-50 border rounded-xl p-4 flex items-start gap-3">
                <span className="text-xl">📍</span>
                <div>
                  <p className="text-sm font-medium text-gray-700">{item.restaurant?.name}</p>
                  {item.restaurant?.address
                    ? <p className="text-sm text-gray-500 mt-0.5">{item.restaurant.address}</p>
                    : <p className="text-sm text-gray-400 mt-0.5 italic">No address provided — contact the restaurant for details.</p>
                  }
                </div>
              </div>
            )}
          </div>

          {canClaim && (
            <div className="border-t pt-5">
              <div className="bg-green-50 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🤝</span>
                  <h3 className="font-bold text-gray-800 text-lg">Claim This Food</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Quantity Needed ({item.unit})
                    </label>
                    <input
                      type="number"
                      value={qty}
                      onChange={e => setQty(e.target.value)}
                      min="0.1"
                      max={item.quantity}
                      step="any"
                      placeholder={`Max ${item.quantity}`}
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes (optional)</label>
                    <input
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="e.g. for 30 people, can pickup at 6pm"
                      className="w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                    />
                  </div>
                </div>

                <button
                  onClick={handleClaim}
                  disabled={claiming}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition disabled:opacity-60 text-base">
                  {claiming ? 'Submitting...' : 'Claim This Food'}
                </button>
                <p className="text-xs text-gray-500 text-center">
                  The restaurant will review and approve your claim.
                </p>
              </div>
            </div>
          )}

          {claimed && (
            <div className="border-t pt-5">
              <div className="bg-green-50 rounded-2xl p-5 text-center">
                <div className="text-4xl mb-2">✅</div>
                <p className="font-bold text-green-700 text-lg">Claim Submitted!</p>
                <p className="text-sm text-gray-600 mt-1">Awaiting restaurant approval. Check your claims tracker.</p>
              </div>
            </div>
          )}

          {!user && item.status === 'available' && (
            <div className="border-t pt-5 text-center">
              <p className="text-gray-600 mb-3 text-sm">Sign in to claim this food</p>
              <Link to="/login"
                className="inline-block bg-green-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-green-700 transition">
                Sign In to Claim
              </Link>
            </div>
          )}

          {item.status !== 'available' && !claimed && user && (
            <div className="border-t pt-5 text-center">
              <p className="text-gray-400 text-sm">This item is no longer available for claiming.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
