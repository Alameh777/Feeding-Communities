<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Prediction extends Model
{
    protected $fillable = [
        'restaurant_id', 'predicted_date', 'food_type', 'predicted_quantity',
        'confidence', 'reasoning', 'was_accurate',
    ];
    protected $casts = ['predicted_date' => 'date', 'was_accurate' => 'boolean'];
    public function restaurant() { return $this->belongsTo(Restaurant::class); }
}
