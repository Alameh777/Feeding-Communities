import { useState, useEffect } from 'react';
import { notificationApi } from '../api/endpoints';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const typeIcon = { new_claim: '📦', claim_response: '✅', surplus_nearby: '🥗', system: 'ℹ️' };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationApi.getAll()
      .then(r => setNotifications(r.data.data || []))
      .catch(() => toast.error('Failed to load.'))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setNotifications(ns => ns.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
    } catch {}
  };

  const markAll = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications(ns => ns.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
      toast.success('All marked as read.');
    } catch {}
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <button onClick={markAll} className="text-sm text-green-600 hover:underline">Mark all read</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="bg-white rounded-xl border h-16 animate-pulse" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🔔</div>
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} onClick={() => !n.read_at && markRead(n.id)}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${n.read_at ? 'bg-white text-gray-500' : 'bg-green-50 border-green-200 font-medium'}`}>
              <span className="text-2xl">{typeIcon[n.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-gray-800 text-sm">{n.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">{format(new Date(n.created_at), 'MMM d, HH:mm')}</p>
              </div>
              {!n.read_at && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
