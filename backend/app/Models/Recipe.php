<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Recipe extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'title', 'description', 'ingredients', 'instructions',
        'prep_time', 'cook_time', 'servings', 'cultural_tag', 'dietary_tags',
        'image', 'is_ai_generated', 'likes_count', 'is_public', 'difficulty',
    ];

    protected $casts = [
        'ingredients' => 'array',
        'instructions' => 'array',
        'dietary_tags' => 'array',
        'is_ai_generated' => 'boolean',
        'is_public' => 'boolean',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function communityPosts() { return $this->hasMany(CommunityPost::class); }
    public function likes() { return $this->morphMany(Like::class, 'likeable'); }
}
