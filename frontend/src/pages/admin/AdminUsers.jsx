import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';

const ROLE_BADGE = {
  admin:      'bg-purple-100 text-purple-700',
  restaurant: 'bg-orange-100 text-orange-700',
  ngo:        'bg-blue-100 text-blue-700',
  user:       'bg-green-100 text-green-700',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ search, role, page });
      setUsers(res.data.data || []);
      setMeta({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        total: res.data.total,
      });
    } catch { toast.error('Failed to load users.'); }
    finally { setLoading(false); }
  }, [search, role, page]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (user) => {
    try {
      await adminApi.toggleUserStatus(user.id);
      setUsers(u => u.map(x => x.id === user.id ? { ...x, is_active: !x.is_active } : x));
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}.`);
    } catch { toast.error('Failed to update status.'); }
  };

  return (
    <div className="space-y-5 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Admin</p>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          onKeyDown={e => e.key === 'Enter' && load()}
          placeholder="Search name or email..."
          className="flex-1 min-w-48 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <select
          value={role}
          onChange={e => { setRole(e.target.value); setPage(1); }}
          className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="restaurant">Restaurant</option>
          <option value="ngo">NGO</option>
          <option value="admin">Admin</option>
        </select>
        <button onClick={load}
          className="bg-purple-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-purple-700 transition">
          Search
        </button>
      </div>

      {meta.total !== undefined && (
        <p className="text-sm text-gray-500">{meta.total} users found</p>
      )}

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-2">👤</div>
            <p className="text-gray-500">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">User</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Role</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Approved</th>
                  <th className="text-left px-5 py-3 font-semibold text-gray-600">Profile</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((u, i) => (
                  <tr key={u.id} className={`hover:bg-gray-50 transition fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                      {u.phone && <p className="text-xs text-gray-400">{u.phone}</p>}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${ROLE_BADGE[u.role] || 'bg-gray-100 text-gray-500'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.is_approved ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {u.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-500">
                      {u.restaurant?.name || u.ngo?.name || u.address || '—'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleToggle(u)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                          u.is_active
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                        }`}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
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
