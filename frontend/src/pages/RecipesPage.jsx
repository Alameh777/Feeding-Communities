import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recipeApi } from '../api/endpoints';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const DIFFICULTY_COLOR = {
  easy:   'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  hard:   'bg-red-100 text-red-600',
};

export default function RecipesPage() {
  const { user } = useAuthStore();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cultural, setCultural] = useState('');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await recipeApi.getAll({ search, cultural_tag: cultural });
      setRecipes(res.data.data || []);
    } catch { toast.error('Failed to load recipes.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleLike = async (id, e) => {
    e.stopPropagation();
    if (!user) { toast.error('Login to like recipes.'); return; }
    try {
      const res = await recipeApi.like(id);
      setRecipes(r => r.map(rec => rec.id === id ? { ...rec, likes_count: res.data.likes_count } : rec));
    } catch {}
  };

  return (
    <div className="fade-in">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Community Recipes</h1>
          <p className="text-gray-500 text-sm">Budget-friendly, culturally-rich recipes from our community</p>
        </div>
        {user && (
          <div className="flex gap-2">
            <Link to="/my-recipes"
              className="border border-green-600 text-green-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-50 transition">
              My Recipes
            </Link>
            <Link to="/fridge"
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:from-purple-700 hover:to-indigo-700 transition">
              🤖 AI Generator
            </Link>
          </div>
        )}
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <input value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load()}
          className="flex-1 min-w-48 border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Search recipes..." />
        <input value={cultural} onChange={e => setCultural(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load()}
          className="border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-36"
          placeholder="Cuisine..." />
        <button onClick={load}
          className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700 transition">
          Search
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-72 animate-pulse" />)}
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📖</div>
          <p className="text-gray-600 font-medium">No recipes found.</p>
          {user && (
            <p className="text-sm mt-2">
              <Link to="/fridge" className="text-green-600 hover:underline">Generate one with AI →</Link>
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recipes.map((recipe, i) => (
            <div key={recipe.id} onClick={() => setSelected(recipe)}
              className={`bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-200 group fade-in-up stagger-${Math.min(i + 1, 6)} cursor-pointer`}>
              <div className="relative overflow-hidden">
                {recipe.image ? (
                  <img src={`http://localhost:8000/storage/${recipe.image}`} alt={recipe.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition duration-300" />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-br from-orange-100 via-amber-100 to-yellow-100 flex items-center justify-center text-6xl">
                    🍲
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                  {recipe.is_ai_generated && (
                    <span className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full font-medium shadow">🤖 AI</span>
                  )}
                  {recipe.cultural_tag && (
                    <span className="bg-white/90 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium shadow capitalize">
                      {recipe.cultural_tag}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-gray-800 leading-snug line-clamp-2 mb-1">{recipe.title}</h3>
                <p className="text-xs text-gray-500 mb-2">by {recipe.user?.name}</p>

                {recipe.description && (
                  <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{recipe.description}</p>
                )}

                <div className="flex items-center gap-2 flex-wrap mb-3">
                  {recipe.prep_time && (
                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">⏱ {recipe.prep_time}m</span>
                  )}
                  {recipe.cook_time && (
                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">🔥 {recipe.cook_time}m</span>
                  )}
                  {recipe.servings && (
                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">🍽 {recipe.servings}</span>
                  )}
                  {recipe.difficulty && (
                    <span className={`text-xs px-2 py-0.5 rounded-lg font-medium capitalize ${DIFFICULTY_COLOR[recipe.difficulty] || 'bg-gray-100 text-gray-500'}`}>
                      {recipe.difficulty}
                    </span>
                  )}
                </div>

                {recipe.dietary_tags?.length > 0 && (
                  <div className="flex gap-1 flex-wrap mb-3">
                    {recipe.dietary_tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full capitalize">
                        {tag}
                      </span>
                    ))}
                    {recipe.dietary_tags.length > 3 && (
                      <span className="text-xs text-gray-400 self-center">+{recipe.dietary_tags.length - 3}</span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t">
                  <button onClick={e => { e.stopPropagation(); handleLike(recipe.id, e); }}
                    className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition">
                    ❤️ <span>{recipe.likes_count || 0}</span>
                  </button>
                  {recipe.ingredients?.length > 0 && (
                    <span className="text-xs text-gray-400">{recipe.ingredients.length} ingredients</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {selected.image ? (
              <img src={`http://localhost:8000/storage/${selected.image}`} alt={selected.title} className="w-full h-52 object-cover rounded-t-2xl" />
            ) : (
              <div className="w-full h-36 bg-gradient-to-br from-orange-100 via-amber-100 to-yellow-100 flex items-center justify-center text-6xl rounded-t-2xl">🍲</div>
            )}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selected.title}</h2>
                  <p className="text-sm text-gray-500">by {selected.user?.name}</p>
                  {selected.cultural_tag && <p className="text-sm text-emerald-600 font-medium capitalize">{selected.cultural_tag} cuisine</p>}
                </div>
                <div className="flex gap-1 flex-shrink-0 flex-wrap justify-end">
                  {selected.is_ai_generated && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">🤖 AI</span>}
                </div>
              </div>

              {selected.description && <p className="text-gray-600 text-sm">{selected.description}</p>}

              <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
                {selected.prep_time && <span>⏱ Prep: {selected.prep_time}min</span>}
                {selected.cook_time && <span>🔥 Cook: {selected.cook_time}min</span>}
                {selected.servings  && <span>🍽 Serves: {selected.servings}</span>}
                {selected.difficulty && (
                  <span className={`capitalize font-medium text-xs px-2 py-0.5 rounded-lg ${DIFFICULTY_COLOR[selected.difficulty] || 'bg-gray-100 text-gray-500'}`}>
                    {selected.difficulty}
                  </span>
                )}
              </div>

              {selected.dietary_tags?.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {selected.dietary_tags.map(tag => (
                    <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full capitalize">{tag}</span>
                  ))}
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Ingredients</h3>
                <ul className="space-y-1">
                  {(selected.ingredients || []).map((ing, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      {typeof ing === 'string' ? ing : `${ing.quantity || ''} ${ing.unit || ''} ${ing.name || ''}`.trim()}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Instructions</h3>
                <ol className="space-y-2">
                  {(selected.instructions || []).map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-600">
                      <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      <span>{typeof step === 'string' ? step : step.description}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <button onClick={e => { handleLike(selected.id, e); setSelected(r => ({ ...r, likes_count: r.likes_count })); }}
                  className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition">
                  ❤️ <span>{selected.likes_count || 0}</span>
                </button>
                <button onClick={() => setSelected(null)}
                  className="border border-gray-300 text-gray-700 px-5 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
