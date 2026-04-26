<?php

namespace App\Http\Controllers;

use App\Models\CommunityPost;
use App\Models\Comment;
use Illuminate\Http\Request;

class CommunityController extends Controller
{
    public function index(Request $request)
    {
        $posts = CommunityPost::with(['user', 'recipe'])
            ->where('is_active', true)
            ->when($request->type, fn($q) => $q->where('type', $request->type))
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($posts);
    }

    public function show(CommunityPost $communityPost)
    {
        return response()->json($communityPost->load(['user', 'recipe', 'comments.user']));
    }

    public function store(Request $request)
    {
        $request->validate([
            'content'   => 'required|string|max:5000',
            'type'      => 'nullable|in:recipe,tip,question,general',
            'recipe_id' => 'nullable|exists:recipes,id',
            'images'    => 'nullable|array',
        ]);

        $data = $request->except('images');
        $data['user_id'] = $request->user()->id;
        $data['type'] = $request->type ?? 'general';

        $images = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $images[] = $image->store('community', 'public');
            }
        }
        $data['images'] = $images;

        $post = CommunityPost::create($data);
        return response()->json(['message' => 'Post created!', 'post' => $post->load('user')], 201);
    }

    public function destroy(Request $request, CommunityPost $communityPost)
    {
        if ($communityPost->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }
        $communityPost->update(['is_active' => false]);
        return response()->json(['message' => 'Post removed.']);
    }

    public function addComment(Request $request, CommunityPost $communityPost)
    {
        $request->validate(['content' => 'required|string|max:1000']);

        $comment = Comment::create([
            'community_post_id' => $communityPost->id,
            'user_id'           => $request->user()->id,
            'content'           => $request->content,
        ]);

        $communityPost->increment('comments_count');

        return response()->json(['comment' => $comment->load('user')], 201);
    }

    public function deleteComment(Request $request, Comment $comment)
    {
        if ($comment->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }
        $comment->post->decrement('comments_count');
        $comment->delete();
        return response()->json(['message' => 'Comment deleted.']);
    }

    public function like(Request $request, CommunityPost $communityPost)
    {
        $user  = $request->user();
        $liked = $communityPost->likes()->where('user_id', $user->id)->exists();

        if ($liked) {
            $communityPost->likes()->where('user_id', $user->id)->delete();
            $communityPost->decrement('likes_count');
            return response()->json(['liked' => false, 'likes_count' => $communityPost->likes_count]);
        }

        $communityPost->likes()->create(['user_id' => $user->id]);
        $communityPost->increment('likes_count');
        return response()->json(['liked' => true, 'likes_count' => $communityPost->likes_count]);
    }
}
