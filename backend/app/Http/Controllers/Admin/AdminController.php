<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Restaurant;
use App\Models\Ngo;
use App\Models\SurplusFood;
use App\Models\FoodClaim;
use App\Models\CommunityPost;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboard()
    {
        return response()->json([
            'stats' => [
                'total_users'        => User::where('role', 'user')->count(),
                'total_restaurants'  => Restaurant::count(),
                'total_ngos'         => Ngo::count(),
                'pending_approvals'  => User::whereIn('role', ['ngo', 'restaurant'])->where('is_approved', false)->count(),
                'active_surplus'     => SurplusFood::where('status', 'available')->count(),
                'total_claims'       => FoodClaim::count(),
                'food_rescued_kg'    => SurplusFood::whereIn('status', ['claimed', 'picked_up'])->sum('quantity'),
                'community_posts'    => CommunityPost::count(),
            ],
        ]);
    }

    public function pendingApprovals()
    {
        $restaurants = User::where('role', 'restaurant')->where('is_approved', false)->with('restaurant')->get();
        $ngos        = User::where('role', 'ngo')->where('is_approved', false)->with('ngo')->get();

        return response()->json(compact('restaurants', 'ngos'));
    }

    public function approveUser(Request $request, User $user)
    {
        $user->update(['is_approved' => true]);

        if ($user->restaurant) {
            $user->restaurant->update(['is_approved' => true]);
        }
        if ($user->ngo) {
            $user->ngo->update(['is_approved' => true]);
        }

        return response()->json(['message' => "User {$user->name} approved."]);
    }

    public function rejectUser(Request $request, User $user)
    {
        $request->validate(['reason' => 'nullable|string']);
        $user->update(['is_active' => false]);

        return response()->json(['message' => "User {$user->name} rejected."]);
    }

    public function getUsers(Request $request)
    {
        $users = User::query()
            ->when($request->role, fn($q) => $q->where('role', $request->role))
            ->when($request->search, fn($q) => $q->where('name', 'like', "%{$request->search}%")
                ->orWhere('email', 'like', "%{$request->search}%"))
            ->with(['restaurant', 'ngo'])
            ->paginate(20);

        return response()->json($users);
    }

    public function toggleUserStatus(User $user)
    {
        $user->update(['is_active' => !$user->is_active]);
        $status = $user->is_active ? 'activated' : 'deactivated';
        return response()->json(['message' => "User {$status}.", 'user' => $user]);
    }

    public function deletePost(CommunityPost $post)
    {
        $post->update(['is_active' => false]);
        return response()->json(['message' => 'Post moderated.']);
    }

    public function surplusOverview()
    {
        $surplus = SurplusFood::with('restaurant')
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($surplus);
    }

    public function deleteSurplus(SurplusFood $surplusFood)
    {
        $surplusFood->delete();
        return response()->json(['message' => 'Surplus listing deleted.']);
    }

    public function getCommunityPosts(Request $request)
    {
        $posts = CommunityPost::with('user')
            ->when($request->search, fn($q) => $q->where('content', 'like', "%{$request->search}%")
                ->orWhere('title', 'like', "%{$request->search}%"))
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($posts);
    }
}
