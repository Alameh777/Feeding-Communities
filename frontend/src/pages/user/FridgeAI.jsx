import { useState, useRef } from 'react';
import { recipeApi, ingredientApi } from '../../api/endpoints';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const DIETARY_OPTIONS = ['halal', 'vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free'];
const CULTURAL_OPTIONS = ['algerian', 'moroccan', 'tunisian', 'egyptian', 'mediterranean', 'middle-eastern', 'french', 'italian', 'any'];

export default function FridgeAI() {
  const { user } = useAuthStore();
  const [ingredients, setIngredients] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [dietary, setDietary] = useState(user?.dietary_preferences || []);
  const [cultural, setCultural] = useState('any');
  const [recipe, setRecipe] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [scanning, setScanning] = useState(false);
  const fileRef = useRef();

  const addIngredient = () => {
    const val = inputVal.trim();
    if (val && !ingredients.includes(val)) {
      setIngredients([...ingredients, val]);
      setInputVal('');
    }
  };

  const removeIngredient = (i) => setIngredients(ingredients.filter((_, idx) => idx !== i));

  const handleKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addIngredient(); } };

  const handleScan = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanning(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await recipeApi.scan(fd);
      const found = res.data.ingredients || [];
      setIngredients(prev => [...new Set([...prev, ...found])]);
      toast.success(`Found ${found.length} ingredients!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Scan failed. Please try again.');
    } finally {
      setScanning(false);
    }
  };

  const generateRecipe = async () => {
    if (ingredients.length === 0) { toast.error('Add at least one ingredient.'); return; }
    setGenerating(true);
    setRecipe(null);
    try {
      const res = await recipeApi.generate({
        ingredients,
        dietary_preferences: dietary,
        cultural_preference: cultural,
        budget: 'budget-friendly',
      });
      setRecipe(res.data.recipe);
      toast.success('Recipe generated!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Generation failed. Please try again.';
      const isIncompatible = err.response?.status === 422;
      toast.error(msg, { duration: isIncompatible ? 6000 : 4000 });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">AI Fridge Chef</h1>
        <p className="text-gray-500 text-sm">Tell us what you have — we'll create a perfect recipe</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
        <h2 className="font-semibold text-gray-700">Your Ingredients</h2>

        <div className="flex gap-2">
          <input
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Type an ingredient and press Enter..."
          />
          <button onClick={addIngredient} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">Add</button>
        </div>

        <button
          onClick={() => { if (fileRef.current) { fileRef.current.value = ''; fileRef.current.click(); } }}
          disabled={scanning}
          className="flex items-center gap-2 border-2 border-dashed border-green-300 text-green-700 rounded-lg px-4 py-2.5 text-sm hover:bg-green-50 transition w-full justify-center"
        >
          {scanning ? '🔍 Scanning...' : '📸 Scan fridge photo (AI)'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleScan} />

        {ingredients.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {ingredients.map((ing, i) => (
              <span key={i} className="flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                {ing}
                <button onClick={() => removeIngredient(i)} className="hover:text-red-600 font-bold ml-1">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
        <h2 className="font-semibold text-gray-700">Preferences</h2>
        <div>
          <p className="text-sm text-gray-500 mb-2">Dietary restrictions</p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map(opt => (
              <button key={opt} onClick={() => setDietary(d => d.includes(opt) ? d.filter(x => x !== opt) : [...d, opt])}
                className={`px-3 py-1 rounded-full text-sm border transition ${dietary.includes(opt) ? 'bg-green-600 text-white border-green-600' : 'border-gray-300 text-gray-600 hover:border-green-400'}`}>
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-2">Cuisine / Cultural style</p>
          <div className="flex flex-wrap gap-2">
            {CULTURAL_OPTIONS.map(opt => (
              <button key={opt} onClick={() => setCultural(opt)}
                className={`px-3 py-1 rounded-full text-sm border transition ${cultural === opt ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-300 text-gray-600 hover:border-emerald-400'}`}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={generateRecipe}
        disabled={generating || ingredients.length === 0}
        className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-4 rounded-2xl hover:from-green-700 hover:to-emerald-700 transition disabled:opacity-60 text-lg"
      >
        {generating ? '🤖 AI is cooking...' : '✨ Generate Recipe with AI'}
      </button>

      {recipe && (
        <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{recipe.title}</h2>
              {recipe.cultural_tag && <p className="text-sm text-emerald-600 font-medium">{recipe.cultural_tag} cuisine</p>}
            </div>
            <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">AI Generated</span>
          </div>

          {recipe.description && <p className="text-gray-600 text-sm">{recipe.description}</p>}

          <div className="flex gap-4 text-sm text-gray-500">
            {recipe.prep_time && <span>Prep: {recipe.prep_time}min</span>}
            {recipe.cook_time && <span>Cook: {recipe.cook_time}min</span>}
            {recipe.servings && <span>Serves: {recipe.servings}</span>}
            {recipe.difficulty && <span className="capitalize">Level: {recipe.difficulty}</span>}
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Ingredients</h3>
            <ul className="space-y-1">
              {recipe.ingredients?.map((ing, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                  {typeof ing === 'string' ? ing : `${ing.quantity || ''} ${ing.unit || ''} ${ing.name || ing}`}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Instructions</h3>
            <ol className="space-y-2">
              {recipe.instructions?.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-600">
                  <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <span>{typeof step === 'string' ? step : step.description}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex gap-2 flex-wrap">
            {recipe.dietary_tags?.map(tag => (
              <span key={tag} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
