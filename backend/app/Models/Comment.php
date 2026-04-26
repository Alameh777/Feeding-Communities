<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Comment extends Model
{
    protected $fillable = ['community_post_id', 'user_id', 'content', 'likes_count'];
    public function post() { return $this->belongsTo(CommunityPost::class, 'community_post_id'); }
    public function user() { return $this->belongsTo(User::class); }
    public function likes() { return $this->morphMany(Like::class, 'likeable'); }
}
