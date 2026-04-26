<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\SurplusFoodController;
use App\Http\Controllers\RecipeController;
use App\Http\Controllers\CommunityController;
use App\Http\Controllers\PredictionController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Admin\AdminController;

// Public routes
Route::post('/register',        [AuthController::class, 'register']);
Route::post('/login',           [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password',  [AuthController::class, 'resetPassword']);

// Public read-only
Route::get('/surplus',              [SurplusFoodController::class, 'index']);
Route::get('/surplus/{surplusFood}',[SurplusFoodController::class, 'show']);
Route::get('/recipes',              [RecipeController::class, 'index']);
Route::get('/recipes/{recipe}',     [RecipeController::class, 'show']);
Route::get('/community',            [CommunityController::class, 'index']);
Route::get('/community/{communityPost}', [CommunityController::class, 'show']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout',          [AuthController::class, 'logout']);
    Route::get('/me',               [AuthController::class, 'me']);
    Route::post('/profile',         [AuthController::class, 'updateProfile']);

    // Notifications
    Route::get('/notifications',            [NotificationController::class, 'index']);
    Route::get('/notifications/unread',     [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/{pushNotification}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all',  [NotificationController::class, 'markAllRead']);

    // Surplus Food - claiming (users & NGOs)
    Route::post('/surplus/{surplusFood}/claim', [SurplusFoodController::class, 'claim']);
    Route::get('/my-claims',                    [SurplusFoodController::class, 'myClaims']);

    // Recipes
    Route::get('/my-recipes',       [RecipeController::class, 'myRecipes']);
    Route::post('/recipes',         [RecipeController::class, 'store']);
    Route::post('/recipes/generate',[RecipeController::class, 'generateFromIngredients']);
    Route::post('/recipes/scan',    [RecipeController::class, 'scanIngredients']);
    Route::post('/recipes/{recipe}/like', [RecipeController::class, 'like']);

    // Fridge ingredients
    Route::get('/ingredients',      [RecipeController::class, 'getUserIngredients']);
    Route::post('/ingredients',     [RecipeController::class, 'saveIngredients']);

    // Community
    Route::post('/community',       [CommunityController::class, 'store']);
    Route::delete('/community/{communityPost}', [CommunityController::class, 'destroy']);
    Route::post('/community/{communityPost}/comments', [CommunityController::class, 'addComment']);
    Route::delete('/comments/{comment}',        [CommunityController::class, 'deleteComment']);
    Route::post('/community/{communityPost}/like', [CommunityController::class, 'like']);

    // Restaurant-only routes
    Route::middleware('role:restaurant')->group(function () {
        Route::post('/surplus',                     [SurplusFoodController::class, 'store']);
        Route::put('/surplus/{surplusFood}',        [SurplusFoodController::class, 'update']);
        Route::delete('/surplus/{surplusFood}',     [SurplusFoodController::class, 'destroy']);
        Route::get('/restaurant/listings',          [SurplusFoodController::class, 'restaurantListings']);
        Route::get('/restaurant/claims',            [SurplusFoodController::class, 'restaurantClaims']);
        Route::patch('/claims/{claim}/respond',     [SurplusFoodController::class, 'respondToClaim']);
        Route::patch('/claims/{claim}/picked-up',   [SurplusFoodController::class, 'markPickedUp']);
        Route::post('/predictions/generate',        [PredictionController::class, 'generate']);
        Route::get('/predictions',                  [PredictionController::class, 'myPredictions']);
        Route::patch('/predictions/{prediction}/accuracy', [PredictionController::class, 'markAccuracy']);
    });

    // Admin-only routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/dashboard',                    [AdminController::class, 'dashboard']);
        Route::get('/pending-approvals',            [AdminController::class, 'pendingApprovals']);
        Route::post('/users/{user}/approve',        [AdminController::class, 'approveUser']);
        Route::post('/users/{user}/reject',         [AdminController::class, 'rejectUser']);
        Route::get('/users',                        [AdminController::class, 'getUsers']);
        Route::patch('/users/{user}/toggle-status', [AdminController::class, 'toggleUserStatus']);
        Route::get('/surplus',                      [AdminController::class, 'surplusOverview']);
        Route::delete('/surplus/{surplusFood}',     [AdminController::class, 'deleteSurplus']);
        Route::delete('/posts/{post}',              [AdminController::class, 'deletePost']);
        Route::get('/predictions',                  [PredictionController::class, 'adminAll']);
        Route::get('/community',                    [AdminController::class, 'getCommunityPosts']);
    });
});
