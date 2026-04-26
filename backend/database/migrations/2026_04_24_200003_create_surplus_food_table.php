<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('surplus_food', function (Blueprint $table) {
            $table->id();
            $table->foreignId('restaurant_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('quantity', 8, 2);
            $table->string('unit')->default('portions');
            $table->string('food_type')->nullable();
            $table->json('allergens')->nullable();
            $table->timestamp('expiry_time');
            $table->timestamp('pickup_from')->nullable();
            $table->timestamp('pickup_until')->nullable();
            $table->enum('status', ['available', 'claimed', 'picked_up', 'expired', 'cancelled'])->default('available');
            $table->string('image')->nullable();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->boolean('is_vegetarian')->default(false);
            $table->boolean('is_halal')->default(false);
            $table->boolean('is_vegan')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('surplus_food');
    }
};
