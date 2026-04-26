import { useState, useEffect } from 'react';
import { adminApi } from '../../api/endpoints';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

export default function AdminCommunity() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCommunityPosts({ search, page });
      setPosts(res.data.data || []);
      setMeta({
        current_page: res.data.current_page,
        last_page: res.data.last_page,
        total: res.data.total,
      });
    } catch { toast.error('Failed to load posts.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const handleDelete = async (post) => {
    if (!confirm(`Remove post by "${post.user?.name}"? This will hide it from the community.`)) return;
    try {
      await adminApi.deletePost(post.id);
      toast.success('Post removed from community.');
      setPosts(p => p.filter(x => x.id !== post.id));
      setMeta(m => ({ ...m, total: (m.total || 1) - 1 }));
    } catch { toast.error('Failed to remove post.'); }
  };

  return (
    <div className="space-y-5 fade-in">
      <div>
        <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">Admin</p>
        <h1 className="text-2xl font-bold text-gray-900">Community Moderation</h1>
      </div>

      <div className="flex gap-3">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load()}
          placeholder="Search posts by content..."
          className="flex-1 border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button onClick={() => { setPage(1); load(); }}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition">
          Search
        </button>
      </div>

      {meta.total !== undefined && (
        <p className="text-sm text-gray-500">{meta.total} posts total</p>
      )}

      <div className="space-y-3">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />
          ))
        ) : posts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border">
            <div className="text-4xl mb-2">💬</div>
            <p className="text-gray-500">No posts found</p>
          </div>
        ) : posts.map((post, i) => (
          <div key={post.id} className={`bg-white rounded-2xl border p-5 fade-in-up stagger-${Math.min(i + 1, 6)}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600 flex-shrink-0">
                    {post.user?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-800 text-sm">{post.user?.name}</span>
                    <span className="text-xs text-gray-400 ml-2">{post.user?.email}</span>
                  </div>
                  {post.created_at && (
                    <span className="text-xs text-gray-400 ml-auto flex-shrink-0">
                      {format(parseISO(post.created_at), 'MMM d, yyyy · HH:mm')}
                    </span>
                  )}
                </div>
                {post.title && (
                  <p className="font-semibold text-gray-800 mb-1">{post.title}</p>
                )}
                <p className="text-sm text-gray-600 line-clamp-3">{post.content}</p>
                <div className="flex gap-4 mt-2 text-xs text-gray-400">
                  <span>❤️ {post.likes_count || 0} likes</span>
                  {post.image && <span>📷 Has image</span>}
                </div>
              </div>
              <button
                onClick={() => handleDelete(post)}
                className="flex-shrink-0 bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-xl text-sm font-medium transition"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {meta.last_page > 1 && (
        <div className="flex justify-center gap-2">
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
  );
}
