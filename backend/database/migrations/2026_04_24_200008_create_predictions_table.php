<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('predictions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('restaurant_id')->constrained()->cascadeOnDelete();
            $table->date('predicted_date');
            $table->string('food_type')->nullable();
            $table->decimal('predicted_quantity', 8, 2)->nullable();
            $table->decimal('confidence', 5, 2)->nullable();
            $table->text('reasoning')->nullable();
            $table->boolean('was_accurate')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('predictions');
    }
};
