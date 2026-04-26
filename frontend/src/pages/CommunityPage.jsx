import { useState, useEffect } from 'react';
import { communityApi } from '../api/endpoints';
import useAuthStore from '../store/authStore';
import { handleApiError } from '../utils/formErrors';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function CommunityPage() {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [type, setType] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [commentInputs, setCommentInputs] = useState({});

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await communityApi.getAll();
      setPosts(res.data.data || []);
    } catch { toast.error('Failed to load posts.'); }
    finally { setLoading(false); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('content', content);
      fd.append('type', type);
      const res = await communityApi.create(fd);
      setPosts(p => [res.data.post, ...p]);
      setContent('');
      toast.success('Posted!');
    } catch (err) { handleApiError(err, 'Failed to post.'); }
    finally { setSubmitting(false); }
  };

  const handleLike = async (postId) => {
    if (!user) { toast.error('Login to like.'); return; }
    try {
      const res = await communityApi.like(postId);
      setPosts(p => p.map(post => post.id === postId ? { ...post, likes_count: res.data.likes_count } : post));
    } catch {}
  };

  const handleComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    try {
      const res = await communityApi.addComment(postId, { content: text });
      setCommentInputs(ci => ({ ...ci, [postId]: '' }));
      setPosts(p => p.map(post => post.id === postId ? { ...post, comments_count: (post.comments_count || 0) + 1 } : post));
      toast.success('Comment added!');
    } catch { toast.error('Failed to comment.'); }
  };

  const handleDelete = async (postId) => {
    try {
      await communityApi.delete(postId);
      setPosts(p => p.filter(post => post.id !== postId));
      toast.success('Post removed.');
    } catch { toast.error('Failed to delete.'); }
  };

  const typeColors = { recipe: 'bg-orange-100 text-orange-700', tip: 'bg-blue-100 text-blue-700', question: 'bg-purple-100 text-purple-700', general: 'bg-gray-100 text-gray-600' };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Community</h1>
        <p className="text-gray-500 text-sm">Share recipes, tips, and food stories</p>
      </div>

      {user && (
        <form onSubmit={handlePost} className="bg-white rounded-2xl shadow-sm border p-4 space-y-3">
          <div className="flex gap-2">
            {['general', 'recipe', 'tip', 'question'].map(t => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`px-3 py-1 rounded-full text-sm font-medium capitalize transition ${type === t ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {t}
              </button>
            ))}
          </div>
          <textarea value={content} onChange={e => setContent(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            rows={3} placeholder="Share a recipe, tip, or thought..." />
          <button type="submit" disabled={submitting || !content.trim()}
            className="bg-green-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-60">
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-2xl border h-32 animate-pulse" />)}</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-6xl mb-4">💬</div>
          <p>No posts yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <div key={post.id} className="bg-white rounded-2xl shadow-sm border p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 bg-green-200 rounded-full flex items-center justify-center font-bold text-green-800 text-sm">
                    {post.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{post.user?.name}</p>
                    <p className="text-xs text-gray-400">{format(new Date(post.created_at), 'MMM d, HH:mm')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${typeColors[post.type] || typeColors.general}`}>{post.type}</span>
                  {user && (user.id === post.user_id || user.role === 'admin') && (
                    <button onClick={() => handleDelete(post.id)} className="text-xs text-red-400 hover:text-red-600">Delete</button>
                  )}
                </div>
              </div>

              <p className="text-gray-700 text-sm whitespace-pre-wrap">{post.content}</p>

              <div className="flex items-center gap-4 border-t pt-2">
                <button onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition">
                  ❤️ {post.likes_count || 0}
                </button>
                <span className="text-sm text-gray-400">💬 {post.comments_count || 0}</span>
              </div>

              {user && (
                <div className="flex gap-2">
                  <input value={commentInputs[post.id] || ''} onChange={e => setCommentInputs(ci => ({ ...ci, [post.id]: e.target.value }))}
                    className="flex-1 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Write a comment..." onKeyDown={e => e.key === 'Enter' && handleComment(post.id)} />
                  <button onClick={() => handleComment(post.id)} className="bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-sm transition">Send</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
