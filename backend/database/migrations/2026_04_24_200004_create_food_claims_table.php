<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('food_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('surplus_food_id')->constrained('surplus_food')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->enum('claimer_type', ['user', 'ngo'])->default('user');
            $table->enum('status', ['pending', 'approved', 'picked_up', 'rejected', 'cancelled'])->default('pending');
            $table->text('notes')->nullable();
            $table->decimal('quantity_requested', 8, 2)->nullable();
            $table->timestamp('claimed_at')->nullable();
            $table->timestamp('picked_up_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('food_claims');
    }
};
