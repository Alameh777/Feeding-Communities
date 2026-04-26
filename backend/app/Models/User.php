<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 'email', 'password', 'role', 'phone', 'address',
        'lat', 'lng', 'dietary_preferences', 'cultural_preferences',
        'profile_picture', 'is_approved', 'is_active',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'dietary_preferences' => 'array',
            'cultural_preferences' => 'array',
            'is_approved' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function restaurant()
    {
        return $this->hasOne(Restaurant::class);
    }

    public function ngo()
    {
        return $this->hasOne(Ngo::class);
    }

    public function foodClaims()
    {
        return $this->hasMany(FoodClaim::class);
    }

    public function recipes()
    {
        return $this->hasMany(Recipe::class);
    }

    public function ingredients()
    {
        return $this->hasMany(UserIngredient::class);
    }

    public function communityPosts()
    {
        return $this->hasMany(CommunityPost::class);
    }

    public function pushNotifications()
    {
        return $this->hasMany(PushNotification::class);
    }

    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isRestaurant(): bool { return $this->role === 'restaurant'; }
    public function isNgo(): bool { return $this->role === 'ngo'; }
    public function isUser(): bool { return $this->role === 'user'; }
}
