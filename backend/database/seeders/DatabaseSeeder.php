<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Restaurant;
use App\Models\Ngo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin
        User::create([
            'name'        => 'Admin',
            'email'       => 'admin@feedingcommunities.com',
            'password'    => Hash::make('password'),
            'role'        => 'admin',
            'is_approved' => true,
            'is_active'   => true,
        ]);

        // Demo restaurant
        $restaurantUser = User::create([
            'name'        => 'Pizza Palace',
            'email'       => 'pizza@example.com',
            'password'    => Hash::make('password'),
            'role'        => 'restaurant',
            'phone'       => '+1234567890',
            'address'     => '123 Main St, City',
            'lat'         => 36.7372,
            'lng'         => 3.0865,
            'is_approved' => true,
            'is_active'   => true,
        ]);
        Restaurant::create([
            'user_id'     => $restaurantUser->id,
            'name'        => 'Pizza Palace',
            'type'        => 'restaurant',
            'address'     => '123 Main St, City',
            'lat'         => 36.7372,
            'lng'         => 3.0865,
            'phone'       => '+1234567890',
            'is_approved' => true,
            'is_active'   => true,
        ]);

        // Demo NGO
        $ngoUser = User::create([
            'name'        => 'Food Relief NGO',
            'email'       => 'ngo@example.com',
            'password'    => Hash::make('password'),
            'role'        => 'ngo',
            'address'     => '456 Relief Ave, City',
            'lat'         => 36.7400,
            'lng'         => 3.0900,
            'is_approved' => true,
            'is_active'   => true,
        ]);
        Ngo::create([
            'user_id'    => $ngoUser->id,
            'name'       => 'Food Relief NGO',
            'address'    => '456 Relief Ave, City',
            'lat'        => 36.7400,
            'lng'        => 3.0900,
            'focus_area' => 'Food Security',
            'is_approved'=> true,
            'is_active'  => true,
        ]);

        // Demo normal user
        User::create([
            'name'        => 'Sarah Ahmed',
            'email'       => 'user@example.com',
            'password'    => Hash::make('password'),
            'role'        => 'user',
            'address'     => '789 Family St, City',
            'lat'         => 36.7350,
            'lng'         => 3.0850,
            'is_approved' => true,
            'is_active'   => true,
            'dietary_preferences'  => ['halal'],
            'cultural_preferences' => ['algerian', 'mediterranean'],
        ]);
    }
}
