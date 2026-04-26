<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserIngredient extends Model
{
    protected $fillable = ['user_id', 'name', 'quantity', 'unit', 'category', 'expiry_date'];
    protected $casts = ['expiry_date' => 'date'];
    public function user() { return $this->belongsTo(User::class); }
}
