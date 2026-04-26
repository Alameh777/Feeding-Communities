<?php

namespace App\Http\Controllers;

use App\Models\Prediction;
use App\Models\Restaurant;
use App\Services\GrokService;
use Illuminate\Http\Request;

class PredictionController extends Controller
{
    public function __construct(private GrokService $grok) {}

    public function generate(Request $request)
    {
        $request->validate([
            'target_date' => 'required|date|after_or_equal:today',
        ]);

        $restaurant = $request->user()->restaurant;
        if (!$restaurant) {
            return response()->json(['message' => 'Restaurant profile not found.'], 403);
        }

        $prediction = $this->grok->predictSurplus($restaurant, $request->target_date);

        $saved = Prediction::create([
            'restaurant_id'      => $restaurant->id,
            'predicted_date'     => $prediction['predicted_date'],
            'food_type'          => $prediction['food_type'],
            'predicted_quantity' => $prediction['predicted_quantity'] ?? null,
            'confidence'         => $prediction['confidence'] ?? null,
            'reasoning'          => $prediction['reasoning'] ?? null,
        ]);

        return response()->json(['prediction' => $saved]);
    }

    public function myPredictions(Request $request)
    {
        $restaurant = $request->user()->restaurant;
        if (!$restaurant) return response()->json(['message' => 'Not a restaurant.'], 403);

        $predictions = Prediction::where('restaurant_id', $restaurant->id)
            ->orderByDesc('predicted_date')
            ->paginate(20);

        return response()->json($predictions);
    }

    public function adminAll(Request $request)
    {
        $predictions = Prediction::with('restaurant')
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($predictions);
    }

    public function markAccuracy(Request $request, Prediction $prediction)
    {
        $request->validate(['was_accurate' => 'required|boolean']);
        $prediction->update(['was_accurate' => $request->was_accurate]);
        return response()->json(['prediction' => $prediction]);
    }
}
