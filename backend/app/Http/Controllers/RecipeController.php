<?php

namespace App\Http\Controllers;

use App\Models\Recipe;
use App\Models\UserIngredient;
use App\Services\GrokService;
use Illuminate\Http\Request;

class RecipeController extends Controller
{
    public function __construct(private GrokService $grok) {}

    public function index(Request $request)
    {
        $recipes = Recipe::with('user')
            ->where('is_public', true)
            ->when($request->cultural_tag, fn($q) => $q->where('cultural_tag', $request->cultural_tag))
            ->when($request->search, fn($q) => $q->where('title', 'like', "%{$request->search}%"))
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($recipes);
    }

    public function show(Recipe $recipe)
    {
        return response()->json($recipe->load('user'));
    }

    public function myRecipes(Request $request)
    {
        $recipes = Recipe::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($recipes);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'        => 'required|string|max:255',
            'description'  => 'nullable|string',
            'ingredients'  => 'required|array',
            'instructions' => 'required|array',
            'prep_time'    => 'nullable|integer',
            'cook_time'    => 'nullable|integer',
            'servings'     => 'nullable|integer',
            'cultural_tag' => 'nullable|string',
            'dietary_tags' => 'nullable|array',
            'difficulty'   => 'nullable|in:easy,medium,hard',
            'is_public'    => 'boolean',
        ]);

        $data = $request->except('image');
        $data['user_id'] = $request->user()->id;

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('recipes', 'public');
        }

        $recipe = Recipe::create($data);
        return response()->json(['message' => 'Recipe created!', 'recipe' => $recipe], 201);
    }

    public function generateFromIngredients(Request $request)
    {
        $request->validate([
            'ingredients'          => 'required|array|min:1',
            'dietary_preferences'  => 'nullable|array',
            'cultural_preference'  => 'nullable|string',
            'budget'               => 'nullable|string',
        ]);

        $recipe = $this->grok->generateRecipe(
            $request->ingredients,
            [
                'dietary'  => $request->dietary_preferences ?? [],
                'cultural' => $request->cultural_preference ?? 'any',
                'budget'   => $request->budget ?? 'budget-friendly',
            ]
        );

        if (!empty($recipe['incompatible'])) {
            return response()->json(['message' => $recipe['message']], 422);
        }

        $saved = Recipe::create([
            'user_id'        => $request->user()->id,
            'title'          => $recipe['title'],
            'description'    => $recipe['description'] ?? null,
            'ingredients'    => $recipe['ingredients'],
            'instructions'   => $recipe['instructions'],
            'prep_time'      => $recipe['prep_time'] ?? null,
            'cook_time'      => $recipe['cook_time'] ?? null,
            'servings'       => $recipe['servings'] ?? 4,
            'cultural_tag'   => $recipe['cultural_tag'] ?? null,
            'dietary_tags'   => $recipe['dietary_tags'] ?? [],
            'difficulty'     => $recipe['difficulty'] ?? 'easy',
            'is_ai_generated'=> true,
            'is_public'      => false,
        ]);

        return response()->json(['recipe' => $saved->load('user'), 'raw_ai' => $recipe]);
    }

    public function scanIngredients(Request $request)
    {
        $request->validate(['image' => 'required|image|max:5120']);

        $imageData = base64_encode(file_get_contents($request->file('image')->getRealPath()));
        $ingredients = $this->grok->analyzeIngredients($imageData);

        return response()->json(['ingredients' => $ingredients]);
    }

    public function getUserIngredients(Request $request)
    {
        return response()->json($request->user()->ingredients()->get());
    }

    public function saveIngredients(Request $request)
    {
        $request->validate([
            'ingredients'            => 'required|array',
            'ingredients.*.name'     => 'required|string',
            'ingredients.*.quantity' => 'nullable|string',
            'ingredients.*.unit'     => 'nullable|string',
            'ingredients.*.category' => 'nullable|string',
        ]);

        $request->user()->ingredients()->delete();
        $items = array_map(fn($i) => array_merge($i, ['user_id' => $request->user()->id]), $request->ingredients);
        UserIngredient::insert($items);

        return response()->json(['message' => 'Ingredients saved!', 'count' => count($items)]);
    }

    public function like(Request $request, Recipe $recipe)
    {
        $user  = $request->user();
        $liked = $recipe->likes()->where('user_id', $user->id)->exists();

        if ($liked) {
            $recipe->likes()->where('user_id', $user->id)->delete();
            $recipe->decrement('likes_count');
            return response()->json(['liked' => false, 'likes_count' => $recipe->likes_count]);
        }

        $recipe->likes()->create(['user_id' => $user->id]);
        $recipe->increment('likes_count');
        return response()->json(['liked' => true, 'likes_count' => $recipe->likes_count]);
    }
}
