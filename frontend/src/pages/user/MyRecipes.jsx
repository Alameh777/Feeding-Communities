import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { recipeApi } from '../../api/endpoints';
import toast from 'react-hot-toast';

const DIFFICULTY_COLOR = { easy: 'text-green-600', medium: 'text-yellow-600', hard: 'text-red-600' };
const DIETARY_TAGS = ['halal', 'vegetarian', 'vegan', 'gluten-free', 'dairy-free'];
const CULTURAL_TAGS = ['Lebanese', 'Syrian', 'Iraqi', 'Egyptian', 'Turkish', 'Indian', 'Mediterranean'];

export default function MyRecipes() {
  const [tab, setTab] = useState('list');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState({
    title: '', description: '',
    ingredientsText: '', instructionsText: '',
    prep_time: '', cook_time: '', servings: '',
    cultural_tag: '', dietary_tags: [],
    difficulty: 'easy', is_public: true,
  });

  useEffect(() => {
    recipeApi.myRecipes()
      .then(res => setRecipes(res.data.data || []))
      .catch(() => toast.error('Failed to load your recipes.'))
      .finally(() => setLoading(false));
  }, []);

  const toggleDietary = (tag) => {
    setForm(f => ({
      ...f,
      dietary_tags: f.dietary_tags.includes(tag)
        ? f.dietary_tags.filter(t => t !== tag)
        : [...f.dietary_tags, tag],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required.'); return; }

    const ingredients = form.ingredientsText.split('\n').map(s => s.trim()).filter(Boolean);
    const instructions = form.instructionsText.split('\n').map(s => s.trim()).filter(Boolean);

    if (ingredients.length === 0) { toast.error('Add at least one ingredient.'); return; }
    if (instructions.length === 0) { toast.error('Add at least one instruction step.'); return; }

    const fd = new FormData();
    fd.append('title', form.title.trim());
    if (form.description.trim()) fd.append('description', form.description.trim());
    ingredients.forEach(i => fd.append('ingredients[]', i));
    instructions.forEach(i => fd.append('instructions[]', i));
    if (form.prep_time)    fd.append('prep_time', form.prep_time);
    if (form.cook_time)    fd.append('cook_time', form.cook_time);
    if (form.servings)     fd.append('servings', form.servings);
    if (form.cultural_tag) fd.append('cultural_tag', form.cultural_tag);
    form.dietary_tags.forEach(t => fd.append('dietary_tags[]', t));
    fd.append('difficulty', form.difficulty);
    fd.append('is_public', form.is_public ? '1' : '0');

    setSaving(true);
    try {
      const res = await recipeApi.create(fd);
      setRecipes(r => [res.data.recipe, ...r]);
      toast.success('Recipe created!');
      setTab('list');
      setForm({
        title: '', description: '',
        ingredientsText: '', instructionsText: '',
        prep_time: '', cook_time: '', servings: '',
        cultural_tag: '', dietary_tags: [],
        difficulty: 'easy', is_public: true,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create recipe.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide">My Cookbook</p>
          <h1 className="text-2xl font-bold text-gray-900">My Recipes</h1>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
          <button onClick={() => setTab('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'list' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>My Recipes</button>
          <button onClick={() => setTab('create')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === 'create' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>+ Create New</button>
        </div>
      </div>

      {tab === 'list' ? (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border">
            <div className="text-5xl mb-3">📖</div>
            <p className="text-gray-600 font-medium">No recipes yet</p>
            <p className="text-sm text-gray-400 mb-5">Create a recipe manually or use Fridge AI!</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setTab('create')}
                className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-green-700 transition">
                + Create Recipe
              </button>
              <Link to="/fridge"
                className="bg-purple-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-purple-700 transition">
                🤖 Fridge AI
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipes.map((recipe, i) => (
              <div key={recipe.id} onClick={() => setSelected(recipe)}
                className={`bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-md transition group fade-in-up stagger-${Math.min(i + 1, 6)} cursor-pointer`}>
                {recipe.image ? (
                  <img src={`http://localhost:8000/storage/${recipe.image}`} alt={recipe.title}
                    className="w-full h-44 object-cover group-hover:scale-105 transition duration-300" />
                ) : (
                  <div className="w-full h-44 bg-gradient-to-br from-orange-100 to-amber-200 flex items-center justify-center text-5xl">
                    🍲
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-bold text-gray-800 leading-snug line-clamp-2">{recipe.title}</h3>
                    <div className="flex gap-1 flex-shrink-0 flex-wrap justify-end">
                      {recipe.is_ai_generated && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">AI</span>
                      )}
                      {!recipe.is_public && (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Private</span>
                      )}
                    </div>
                  </div>
                  {recipe.description && (
                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{recipe.description}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    {recipe.prep_time && <span>⏱ {recipe.prep_time}m</span>}
                    {recipe.cook_time && <span>🔥 {recipe.cook_time}m</span>}
                    {recipe.servings  && <span>🍽 {recipe.servings}</span>}
                    {recipe.difficulty && (
                      <span className={`capitalize font-medium ${DIFFICULTY_COLOR[recipe.difficulty] || 'text-gray-500'}`}>
                        {recipe.difficulty}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    {recipe.cultural_tag ? (
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full capitalize">
                        {recipe.cultural_tag}
                      </span>
                    ) : <span />}
                    <span className="text-sm text-gray-400">❤️ {recipe.likes_count || 0}</span>
                  </div>
                  {recipe.dietary_tags?.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {recipe.dietary_tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full capitalize">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h2 className="font-bold text-gray-900 text-lg mb-5">Create New Recipe</h2>
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Spiced Lentil Soup"
                className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={2} placeholder="A short description of the dish..."
                className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ingredients * <span className="text-gray-400 font-normal">(one per line)</span></label>
                <textarea value={form.ingredientsText} onChange={e => setForm(f => ({ ...f, ingredientsText: e.target.value }))}
                  rows={7} placeholder={"2 cups red lentils\n1 large onion, diced\n3 garlic cloves\n1 tsp cumin\nSalt and pepper to taste"}
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions * <span className="text-gray-400 font-normal">(one step per line)</span></label>
                <textarea value={form.instructionsText} onChange={e => setForm(f => ({ ...f, instructionsText: e.target.value }))}
                  rows={7} placeholder={"Rinse lentils thoroughly\nSauté onion in olive oil until golden\nAdd garlic and spices, cook 1 min\nAdd lentils and 4 cups water\nSimmer 20 min until tender"}
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none font-mono" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prep (min)</label>
                <input type="number" value={form.prep_time} onChange={e => setForm(f => ({ ...f, prep_time: e.target.value }))}
                  min="0" placeholder="15"
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cook (min)</label>
                <input type="number" value={form.cook_time} onChange={e => setForm(f => ({ ...f, cook_time: e.target.value }))}
                  min="0" placeholder="30"
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Servings</label>
                <input type="number" value={form.servings} onChange={e => setForm(f => ({ ...f, servings: e.target.value }))}
                  min="1" placeholder="4"
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cultural Cuisine</label>
                <select value={form.cultural_tag} onChange={e => setForm(f => ({ ...f, cultural_tag: e.target.value }))}
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                  <option value="">Select cuisine...</option>
                  {CULTURAL_TAGS.map(c => (
                    <option key={c} value={c.toLowerCase()}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Tags</label>
              <div className="flex gap-2 flex-wrap">
                {DIETARY_TAGS.map(tag => (
                  <button key={tag} type="button" onClick={() => toggleDietary(tag)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition ${
                      form.dietary_tags.includes(tag)
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={form.is_public}
                  onChange={e => setForm(f => ({ ...f, is_public: e.target.checked }))}
                  className="sr-only peer" />
                <div className="w-10 h-5 bg-gray-200 rounded-full peer peer-checked:bg-green-600 peer-focus:ring-2 peer-focus:ring-green-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition peer-checked:after:translate-x-5"></div>
              </label>
              <span className="text-sm text-gray-600">Share recipe with community</span>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setTab('list')}
                className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition">
                Cancel
              </button>
              <button type="submit" disabled={saving}
                className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition disabled:opacity-60">
                {saving ? 'Saving...' : 'Create Recipe'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {selected.image ? (
              <img src={`http://localhost:8000/storage/${selected.image}`} alt={selected.title} className="w-full h-52 object-cover rounded-t-2xl" />
            ) : (
              <div className="w-full h-36 bg-gradient-to-br from-orange-100 to-amber-200 flex items-center justify-center text-6xl rounded-t-2xl">🍲</div>
            )}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selected.title}</h2>
                  {selected.cultural_tag && <p className="text-sm text-emerald-600 font-medium capitalize">{selected.cultural_tag} cuisine</p>}
                </div>
                <div className="flex gap-1 flex-shrink-0 flex-wrap justify-end">
                  {selected.is_ai_generated && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">AI</span>}
                  {!selected.is_public && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Private</span>}
                </div>
              </div>

              {selected.description && <p className="text-gray-600 text-sm">{selected.description}</p>}

              <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
                {selected.prep_time && <span>⏱ Prep: {selected.prep_time}min</span>}
                {selected.cook_time && <span>🔥 Cook: {selected.cook_time}min</span>}
                {selected.servings  && <span>🍽 Serves: {selected.servings}</span>}
                {selected.difficulty && <span className={`capitalize font-medium ${DIFFICULTY_COLOR[selected.difficulty] || 'text-gray-500'}`}>{selected.difficulty}</span>}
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

              <button onClick={() => setSelected(null)}
                className="w-full border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition mt-2">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
