<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class OllamaService
{
    private string $baseUrl;
    private string $model;

    public function __construct()
    {
        $this->baseUrl = config('services.ollama.url', 'http://localhost:11434');
        $this->model   = config('services.ollama.model', 'llama3.2');
    }

    public function generateRecipe(array $ingredients, array $preferences = []): array
    {
        $ingredientList  = implode(', ', $ingredients);
        $dietary         = !empty($preferences['dietary']) ? implode(', ', $preferences['dietary']) : 'none';
        $cultural        = $preferences['cultural'] ?? 'any';
        $budget          = $preferences['budget'] ?? 'budget-friendly';

        $prompt = "You are a helpful cooking assistant. Generate a recipe using ONLY these ingredients: {$ingredientList}.
Dietary restrictions: {$dietary}. Cultural style: {$cultural}. Budget level: {$budget}.
Respond ONLY with valid JSON in this exact format:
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

        $response = Http::timeout(120)->post("{$this->baseUrl}/api/generate", [
            'model'  => $this->model,
            'prompt' => $prompt,
            'stream' => false,
            'format' => 'json',
        ]);

        if ($response->failed()) {
            throw new \Exception('Ollama service unavailable. Make sure Ollama is running.');
        }

        $text = $response->json('response', '{}');
        $data = json_decode($text, true);

        if (!$data || !isset($data['title'])) {
            throw new \Exception('AI returned invalid recipe format. Please try again.');
        }

        return $data;
    }

    public function analyzeIngredients(string $imageBase64): array
    {
        $response = Http::timeout(60)->post("{$this->baseUrl}/api/generate", [
            'model'  => 'llava',
            'prompt' => 'List all food ingredients you can see in this image. Return ONLY a JSON array of ingredient names. Example: ["tomatoes", "onions", "garlic"]',
            'images' => [$imageBase64],
            'stream' => false,
            'format' => 'json',
        ]);

        if ($response->failed()) {
            throw new \Exception('Image analysis unavailable.');
        }

        $text = $response->json('response', '[]');
        $data = json_decode($text, true);

        return is_array($data) ? $data : [];
    }

    public function isAvailable(): bool
    {
        try {
            $response = Http::timeout(5)->get("{$this->baseUrl}/api/tags");
            return $response->successful();
        } catch (\Exception $e) {
            return false;
        }
    }
}
