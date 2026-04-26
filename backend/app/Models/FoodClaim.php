<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FoodClaim extends Model
{
    use HasFactory;

    protected $fillable = [
        'surplus_food_id', 'user_id', 'claimer_type', 'status',
        'notes', 'quantity_requested', 'claimed_at', 'picked_up_at',
    ];

    protected $casts = [
        'claimed_at' => 'datetime',
        'picked_up_at' => 'datetime',
    ];

    public function surplusFood() { return $this->belongsTo(SurplusFood::class); }
    public function user() { return $this->belongsTo(User::class); }
}
