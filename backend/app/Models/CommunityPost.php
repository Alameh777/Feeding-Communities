<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CommunityPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'content', 'type', 'recipe_id', 'images', 'likes_count', 'comments_count', 'is_active',
    ];

    protected $casts = [
        'images' => 'array',
        'is_active' => 'boolean',
    ];

    public function user() { return $this->belongsTo(User::class); }
    public function recipe() { return $this->belongsTo(Recipe::class); }
    public function comments() { return $this->hasMany(Comment::class); }
    public function likes() { return $this->morphMany(Like::class, 'likeable'); }
}
