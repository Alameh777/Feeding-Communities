import { useState, useEffect } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const STATUS_BADGE = {
  available: 'bg-green-100 text-green-700',
  claimed:   'bg-yellow-100 text-yellow-700',
  picked_up: 'bg-purple-100 text-purple-700',
  expired:   'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-100 text-red-500',
};

export default function AdminSurplus() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    setLoading(true);
    adminApi.getSurplus()
      .then(res => {
        setItems(res.data.data || []);
        setMeta({
          current_page: res.data.current_page,
          last_page: res.data.last_page,
          total: res.data.total,
        });
      })
      .catch(() => toast.error('Failed to load surplus data.'))
      .finally(() => setLoading(false));
  }, [page]);

  function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    setDeletingId(item.id);
    adminApi.deleteSurplus(item.id)
      .then(() => {
        setItems(prev => prev.filter(i => i.id !== item.id));
        setMeta(prev => ({ ...prev, total: (prev.total || 1) - 1 }));
        toast.success('Surplus listing deleted.');
      })
      .catch(() => toast.error('Failed to delete listing.'))
      .finally(() => setDeletingId(null));
  }

  const statusCounts = {
    available: items.filter(i => i.status === 'available').length,
    claimed:   items.filter(i => i.status === 'claimed').length,
    picked_up: items.filter(i => i.status === 'picked_up').length,
  };

  return (
    <div className="space-y-5 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Admin</p>
        <h1 className="text-2xl font-bold text-gray-900">Surplus Food Overview</h1>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 rounded-2xl p-4">
          <p className="text-2xl font-bold text-green-600">{statusCounts.available}</p>
          <p className="text-xs text-gray-500 mt-0.5">Available</p>
        </div>
        <div className="bg-yellow-50 rounded-2xl p-4">
          <p className="text-2xl font-bold text-yellow-600">{statusCounts.claimed}</p>
          <p className="text-xs text-gray-500 mt-0.5">Claimed</p>
        </div>
        <div className="bg-purple-50 rounded-2xl p-4">
          <p className="text-2xl font-bold text-purple-600">{statusCounts.picked_up}</p>
          <p className="text-xs text-gray-500 mt-0.5">Picked Up</p>
        </div>
      </div>

      {meta.total !== undefined && (
        <p className="text-sm text-gray-500">{meta.total} total listings</p>
      )}

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-2">🥗</div>
            <p className="text-gray-500">No surplus food found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Food Item</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Restaurant</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Qty</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Expires</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Posted</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((item, i) => (
                  <tr key={item.id} className={`hover:bg-gray-50 transition fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img src={`http://localhost:8000/storage/${item.image}`} alt=""
                            className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center text-base flex-shrink-0">🥗</div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-800">{item.title}</p>
                          <p className="text-xs text-gray-400 capitalize">{item.food_type || 'general'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-700">{item.restaurant?.name || '—'}</td>
                    <td className="px-5 py-3 text-gray-700 whitespace-nowrap">{item.quantity} {item.unit}</td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_BADGE[item.status] || 'bg-gray-100 text-gray-500'}`}>
                        {item.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">
                      {item.expiry_time ? format(parseISO(item.expiry_time), 'MMM d, HH:mm') : '—'}
                    </td>
                    <td className="px-5 py-3 text-xs whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">
                          {item.created_at ? format(parseISO(item.created_at), 'MMM d, yyyy') : '—'}
                        </span>
                        <button
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-40 transition"
                          title="Delete surplus"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m2 0a1 1 0 00-1-1h-4a1 1 0 00-1 1H5a1 1 0 000 2h14a1 1 0 000-2h-2z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta.last_page > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-sm border hover:bg-gray-50 disabled:opacity-50 transition">
              ← Prev
            </button>
            <span className="px-3 py-1.5 text-sm text-gray-600">
              {meta.current_page} / {meta.last_page}
            </span>
            <button onClick={() => setPage(p => Math.min(meta.last_page, p + 1))} disabled={page === meta.last_page}
              className="px-3 py-1.5 rounded-lg text-sm border hover:bg-gray-50 disabled:opacity-50 transition">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
