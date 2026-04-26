<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Restaurant extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'name', 'description', 'address', 'lat', 'lng',
        'phone', 'type', 'logo', 'opening_hours', 'is_approved', 'is_active',
    ];

    protected $casts = [
        'opening_hours' => 'array',
        'is_approved' => 'boolean',
        'is_active' => 'boolean',
        'lat' => 'float',
        'lng' => 'float',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function surplusFood() { return $this->hasMany(SurplusFood::class); }
    public function predictions() { return $this->hasMany(Prediction::class); }
    public function activeSurplus() { return $this->hasMany(SurplusFood::class)->where('status', 'available'); }
}
