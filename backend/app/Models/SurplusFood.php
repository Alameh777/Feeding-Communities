<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SurplusFood extends Model
{
    use HasFactory;

    protected $fillable = [
        'restaurant_id', 'title', 'description', 'quantity', 'unit', 'food_type',
        'allergens', 'expiry_time', 'pickup_from', 'pickup_until', 'status',
        'image', 'lat', 'lng', 'is_vegetarian', 'is_halal', 'is_vegan',
    ];

    protected $casts = [
        'allergens' => 'array',
        'expiry_time' => 'datetime',
        'pickup_from' => 'datetime',
        'pickup_until' => 'datetime',
        'is_vegetarian' => 'boolean',
        'is_halal' => 'boolean',
        'is_vegan' => 'boolean',
        'lat' => 'float',
        'lng' => 'float',
    ];

    public function restaurant() { return $this->belongsTo(Restaurant::class); }
    public function claims() { return $this->hasMany(FoodClaim::class); }
    public function activeClaim() { return $this->hasOne(FoodClaim::class)->whereIn('status', ['pending', 'approved']); }

    public function scopeAvailable($query) { return $query->where('status', 'available'); }
    public function scopeNearby($query, $lat, $lng, $radius = 10)
    {
        return $query->selectRaw("*, (6371 * acos(cos(radians(?)) * cos(radians(lat)) * cos(radians(lng) - radians(?)) + sin(radians(?)) * sin(radians(lat)))) AS distance", [$lat, $lng, $lat])
            ->having('distance', '<', $radius)
            ->orderBy('distance');
    }
}
