<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->json('ingredients');
            $table->json('instructions');
            $table->integer('prep_time')->nullable();
            $table->integer('cook_time')->nullable();
            $table->integer('servings')->default(1);
            $table->string('cultural_tag')->nullable();
            $table->json('dietary_tags')->nullable();
            $table->string('image')->nullable();
            $table->boolean('is_ai_generated')->default(false);
            $table->integer('likes_count')->default(0);
            $table->boolean('is_public')->default(true);
            $table->string('difficulty')->default('easy');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recipes');
    }
};
