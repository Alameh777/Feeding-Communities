<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ngo extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'name', 'description', 'address', 'lat', 'lng',
        'phone', 'focus_area', 'logo', 'registration_number', 'is_approved', 'is_active',
    ];

    protected $casts = [
        'is_approved' => 'boolean',
        'is_active' => 'boolean',
        'lat' => 'float',
        'lng' => 'float',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function foodClaims() { return $this->hasManyThrough(FoodClaim::class, User::class, 'id', 'user_id', 'user_id', 'id'); }
}
