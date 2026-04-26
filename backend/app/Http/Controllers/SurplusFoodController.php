<?php

namespace App\Http\Controllers;

use App\Models\SurplusFood;
use App\Models\FoodClaim;
use App\Models\PushNotification;
use App\Events\SurplusFoodPosted;
use App\Events\NewNotification;
use App\Mail\NotificationMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Http\Request;

class SurplusFoodController extends Controller
{
    public function index(Request $request)
    {
        $query = SurplusFood::with('restaurant')->where('status', 'available');

        if ($request->lat && $request->lng) {
            $query->nearby($request->lat, $request->lng, $request->radius ?? 15);
        }

        if ($request->food_type) $query->where('food_type', $request->food_type);
        if ($request->boolean('is_halal'))      $query->where('is_halal', true);
        if ($request->boolean('is_vegetarian')) $query->where('is_vegetarian', true);
        if ($request->boolean('is_vegan'))      $query->where('is_vegan', true);

        return response()->json($query->orderByDesc('created_at')->paginate(20));
    }

    public function show(SurplusFood $surplusFood)
    {
        return response()->json($surplusFood->load(['restaurant', 'claims.user']));
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'        => 'required|string|max:255',
            'description'  => 'nullable|string',
            'quantity'     => 'required|numeric|min:0.1',
            'unit'         => 'required|string',
            'food_type'    => 'nullable|string',
            'expiry_time'  => 'required|date|after:now',
            'pickup_from'  => 'nullable|date',
            'pickup_until' => 'nullable|date|after:pickup_from',
            'allergens'    => 'nullable|array',
            'is_halal'     => 'boolean',
            'is_vegetarian'=> 'boolean',
            'is_vegan'     => 'boolean',
            'lat'          => 'nullable|numeric|between:-90,90',
            'lng'          => 'nullable|numeric|between:-180,180',
        ]);

        $restaurant = $request->user()->restaurant;
        if (!$restaurant) {
            return response()->json(['message' => 'Restaurant profile not found.'], 403);
        }

        $data = $request->except(['image', 'lat', 'lng']);
        $data['restaurant_id'] = $restaurant->id;
        $data['lat'] = $request->lat ?? $restaurant->lat;
        $data['lng'] = $request->lng ?? $restaurant->lng;

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('surplus', 'public');
        }

        $surplus = SurplusFood::create($data);
        event(new SurplusFoodPosted($surplus->load('restaurant')));

        return response()->json(['message' => 'Surplus food posted!', 'surplus' => $surplus], 201);
    }

    public function update(Request $request, SurplusFood $surplusFood)
    {
        if ($surplusFood->restaurant->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $surplusFood->update($request->only([
            'title', 'description', 'quantity', 'unit', 'food_type',
            'expiry_time', 'pickup_from', 'pickup_until', 'status',
            'allergens', 'is_halal', 'is_vegetarian', 'is_vegan',
        ]));

        return response()->json(['surplus' => $surplusFood]);
    }

    public function destroy(Request $request, SurplusFood $surplusFood)
    {
        if ($surplusFood->restaurant->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }
        $surplusFood->update(['status' => 'cancelled']);
        return response()->json(['message' => 'Listing cancelled.']);
    }

    public function claim(Request $request, SurplusFood $surplusFood)
    {
        if ($surplusFood->status !== 'available') {
            return response()->json(['message' => 'This food is no longer available.'], 422);
        }

        $existing = FoodClaim::where('surplus_food_id', $surplusFood->id)
            ->where('user_id', $request->user()->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();

        if ($existing) {
            return response()->json(['message' => 'You already claimed this item.'], 422);
        }

        $claim = FoodClaim::create([
            'surplus_food_id'    => $surplusFood->id,
            'user_id'            => $request->user()->id,
            'claimer_type'       => $request->user()->role === 'ngo' ? 'ngo' : 'user',
            'status'             => 'pending',
            'notes'              => $request->notes,
            'quantity_requested' => $request->quantity_requested ?? $surplusFood->quantity,
            'claimed_at'         => now(),
        ]);

        $notif = PushNotification::create([
            'user_id' => $surplusFood->restaurant->user_id,
            'type'    => 'new_claim',
            'title'   => 'New Food Claim',
            'message' => "{$request->user()->name} wants to claim: {$surplusFood->title}",
            'data'    => ['claim_id' => $claim->id, 'surplus_id' => $surplusFood->id],
        ]);
        event(new NewNotification($notif));
        Mail::to($surplusFood->restaurant->user->email)
            ->send(new NotificationMail('New Food Claim', $notif->message));

        return response()->json(['message' => 'Claim submitted!', 'claim' => $claim], 201);
    }

    public function myClaims(Request $request)
    {
        $claims = FoodClaim::where('user_id', $request->user()->id)
            ->with('surplusFood.restaurant')
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($claims);
    }

    public function restaurantListings(Request $request)
    {
        $restaurant = $request->user()->restaurant;
        if (!$restaurant) return response()->json(['message' => 'Not a restaurant.'], 403);

        $listings = SurplusFood::where('restaurant_id', $restaurant->id)
            ->withCount('claims')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $listings]);
    }

    public function restaurantClaims(Request $request)
    {
        $restaurant = $request->user()->restaurant;
        if (!$restaurant) return response()->json(['message' => 'Not a restaurant.'], 403);

        $claims = FoodClaim::whereHas('surplusFood', fn($q) => $q->where('restaurant_id', $restaurant->id))
            ->with(['surplusFood', 'user'])
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($claims);
    }

    public function respondToClaim(Request $request, FoodClaim $claim)
    {
        $restaurant = $request->user()->restaurant;
        if (!$restaurant || $claim->surplusFood->restaurant_id !== $restaurant->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $request->validate(['status' => 'required|in:approved,rejected']);
        $claim->update(['status' => $request->status]);

        if ($request->status === 'approved') {
            $claim->surplusFood->update(['status' => 'claimed']);
        }

        $notif = PushNotification::create([
            'user_id' => $claim->user_id,
            'type'    => 'claim_response',
            'title'   => 'Claim ' . ucfirst($request->status),
            'message' => "Your claim for {$claim->surplusFood->title} was {$request->status}.",
            'data'    => ['claim_id' => $claim->id],
        ]);
        event(new NewNotification($notif));
        Mail::to($claim->user->email)
            ->send(new NotificationMail($notif->title, $notif->message));

        return response()->json(['message' => 'Claim updated.', 'claim' => $claim]);
    }

    public function markPickedUp(Request $request, FoodClaim $claim)
    {
        $claim->update(['status' => 'picked_up', 'picked_up_at' => now()]);
        $claim->surplusFood->update(['status' => 'picked_up']);
        return response()->json(['message' => 'Marked as picked up!', 'claim' => $claim]);
    }
}
