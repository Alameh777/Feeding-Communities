<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\Restaurant;
use App\Models\SurplusFood;

class GrokService
{
    private string $apiKey;
    private string $apiUrl;

    public function __construct()
    {
        $this->apiKey = config('services.grok.key');
        $this->apiUrl = config('services.grok.url', 'https://api.x.ai/v1');
    }

    public function generateRecipe(array $ingredients, array $preferences = []): array
    {
        $ingredientList = implode(', ', $ingredients);
        $dietary        = !empty($preferences['dietary']) ? implode(', ', $preferences['dietary']) : 'none';
        $cultural       = $preferences['cultural'] ?? 'any';
        $budget         = $preferences['budget'] ?? 'budget-friendly';

        $prompt = "You are a helpful cooking assistant. Generate a recipe using ONLY these ingredients: {$ingredientList}.
Dietary restrictions: {$dietary}. Cultural style: {$cultural}. Budget level: {$budget}.

IMPORTANT: If ANY of the provided ingredients violate the dietary restrictions (e.g. alcohol for halal, pork for halal/vegetarian, meat for vegan, etc.), you MUST NOT generate a recipe. Instead respond with:
{\"incompatible\": true, \"message\": \"Brief explanation of why, e.g. Vodka is not halal.\"}

If the ingredients are compatible, respond ONLY with valid JSON in this exact format:
{
  \"title\": \"Recipe Name\",
  \"description\": \"Brief description\",
  \"ingredients\": [{\"name\": \"ingredient\", \"quantity\": \"amount\", \"unit\": \"unit\"}],
  \"instructions\": [{\"step\": 1, \"description\": \"Step description\"}],
  \"prep_time\": 15,
  \"cook_time\": 30,
  \"servings\": 4,
  \"difficulty\": \"easy\",
  \"cultural_tag\": \"cuisine type\",
  \"dietary_tags\": [\"tag1\", \"tag2\"],
  \"tips\": \"Optional cooking tips\"
}";

        $response = Http::withToken($this->apiKey)
            ->timeout(30)
            ->post("{$this->apiUrl}/chat/completions", [
                'model'           => 'llama-3.3-70b-versatile',
                'messages'        => [['role' => 'user', 'content' => $prompt]],
                'response_format' => ['type' => 'json_object'],
            ]);

        if ($response->failed()) {
            throw new \Exception('Grok API error: ' . $response->body());
        }

        $content = $response->json('choices.0.message.content', '{}');
        $data    = json_decode($content, true);

        if (!$data) {
            throw new \Exception('AI returned invalid recipe format. Please try again.');
        }

        // incompatible ingredients — pass through to controller
        if (!empty($data['incompatible'])) {
            return $data;
        }

        if (!isset($data['title'])) {
            throw new \Exception('AI returned invalid recipe format. Please try again.');
        }

        return $data;
    }

    public function analyzeIngredients(string $imageBase64): array
    {
        $response = Http::withToken($this->apiKey)
            ->timeout(30)
            ->post("{$this->apiUrl}/chat/completions", [
                'model'           => 'meta-llama/llama-4-scout-17b-16e-instruct',
                'messages' => [[
                    'role'    => 'user',
                    'content' => [
                        ['type' => 'text', 'text' => 'List all food ingredients you can see in this image. Return ONLY a JSON array of ingredient names, no other text. Example: ["tomatoes", "onions", "garlic"]'],
                        ['type' => 'image_url', 'image_url' => ['url' => "data:image/jpeg;base64,{$imageBase64}"]],
                    ],
                ]],
            ]);

        if ($response->failed()) {
            throw new \Exception('Groq image analysis error: ' . $response->body());
        }

        $content = $response->json('choices.0.message.content', '[]');
        // strip any markdown code fences the model may wrap around the JSON
        $content = preg_replace('/```(?:json)?\s*([\s\S]*?)```/', '$1', trim($content));
        $data    = json_decode($content, true);

        return is_array($data) ? array_values($data) : [];
    }

    public function predictSurplus(Restaurant $restaurant, string $targetDate): array
    {
        $history = SurplusFood::where('restaurant_id', $restaurant->id)
            ->where('created_at', '>=', now()->subMonths(3))
            ->get(['title', 'quantity', 'unit', 'food_type', 'created_at', 'status'])
            ->map(fn($f) => [
                'date'     => $f->created_at->format('Y-m-d'),
                'day'      => $f->created_at->format('l'),
                'food'     => $f->title,
                'quantity' => $f->quantity,
                'unit'     => $f->unit,
                'claimed'  => $f->status !== 'expired',
            ]);

        $prompt = "You are a food waste prediction AI. Analyze this restaurant's surplus food history and predict what surplus food they will likely have on {$targetDate}.

Restaurant: {$restaurant->name} ({$restaurant->type})
History (last 3 months): " . json_encode($history) . "

Respond ONLY with valid JSON:
{
  \"predicted_date\": \"{$targetDate}\",
  \"food_type\": \"most likely food type\",
  \"predicted_quantity\": 10.5,
  \"confidence\": 75.0,
  \"reasoning\": \"Brief explanation based on patterns\"
}";

        $response = Http::withToken($this->apiKey)
            ->timeout(30)
            ->post("{$this->apiUrl}/chat/completions", [
                'model'    => 'llama-3.3-70b-versatile',
                'messages' => [['role' => 'user', 'content' => $prompt]],
                'response_format' => ['type' => 'json_object'],
            ]);

        if ($response->failed()) {
            throw new \Exception('Grok API error: ' . $response->body());
        }

        $content = $response->json('choices.0.message.content', '{}');
        $data    = json_decode($content, true);

        if (!$data || !isset($data['food_type'])) {
            throw new \Exception('Grok returned invalid prediction format.');
        }

        return $data;
    }
}
