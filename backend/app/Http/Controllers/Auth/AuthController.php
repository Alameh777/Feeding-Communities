<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Restaurant;
use App\Models\Ngo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $status = Password::sendResetLink($request->only('email'));

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json(['message' => 'Password reset link sent to your email.']);
        }

        return response()->json(['message' => 'No account found with that email.'], 404);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'                 => 'required',
            'email'                 => 'required|email',
            'password'              => 'required|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill(['password' => Hash::make($password)])->save();
                $user->tokens()->delete();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Password reset successfully. You can now log in.']);
        }

        return response()->json(['message' => 'Invalid or expired reset link.'], 422);
    }

    public function register(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role'     => 'required|in:user,ngo,restaurant',
            'phone'    => 'nullable|string|max:20',
            'address'  => 'nullable|string',
            'lat'      => 'nullable|numeric|between:-90,90',
            'lng'      => 'nullable|numeric|between:-180,180',
        ]);

        $needsApproval = in_array($request->role, ['ngo', 'restaurant']);

        $user = User::create([
            'name'        => $request->name,
            'email'       => $request->email,
            'password'    => $request->password,
            'role'        => $request->role,
            'phone'       => $request->phone,
            'address'     => $request->address,
            'lat'         => $request->lat,
            'lng'         => $request->lng,
            'is_approved' => !$needsApproval,
        ]);

        if ($request->role === 'restaurant' && $request->has('restaurant_name')) {
            Restaurant::create([
                'user_id'     => $user->id,
                'name'        => $request->restaurant_name,
                'type'        => $request->restaurant_type ?? 'restaurant',
                'address'     => $request->address,
                'lat'         => $request->lat,
                'lng'         => $request->lng,
                'phone'       => $request->phone,
                'is_approved' => false,
            ]);
        }

        if ($request->role === 'ngo' && $request->has('ngo_name')) {
            Ngo::create([
                'user_id'             => $user->id,
                'name'                => $request->ngo_name,
                'address'             => $request->address,
                'lat'                 => $request->lat,
                'lng'                 => $request->lng,
                'phone'               => $request->phone,
                'registration_number' => $request->registration_number,
                'is_approved'         => false,
            ]);
        }

        $message = $needsApproval
            ? 'Registration submitted. Awaiting admin approval.'
            : 'Registration successful.';

        $token = !$needsApproval ? $user->createToken('auth_token')->plainTextToken : null;

        return response()->json([
            'message' => $message,
            'user'    => $user->load(['restaurant', 'ngo']),
            'token'   => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages(['email' => 'Invalid credentials.']);
        }

        if (!$user->is_active) {
            return response()->json(['message' => 'Your account has been deactivated.'], 403);
        }

        if (in_array($user->role, ['ngo', 'restaurant']) && !$user->is_approved) {
            return response()->json(['message' => 'Your account is pending admin approval.'], 403);
        }

        $user->tokens()->delete();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful.',
            'user'    => $user->load(['restaurant', 'ngo']),
            'token'   => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load(['restaurant', 'ngo']),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'name'                 => 'sometimes|string|max:255',
            'phone'                => 'sometimes|nullable|string|max:20',
            'address'              => 'sometimes|nullable|string',
            'lat'                  => 'sometimes|nullable|numeric',
            'lng'                  => 'sometimes|nullable|numeric',
            'dietary_preferences'  => 'sometimes|nullable|array',
            'cultural_preferences' => 'sometimes|nullable|array',
        ]);

        $user->update($request->only([
            'name', 'phone', 'address', 'lat', 'lng',
            'dietary_preferences', 'cultural_preferences',
        ]));

        if ($request->hasFile('profile_picture')) {
            $path = $request->file('profile_picture')->store('profiles', 'public');
            $user->update(['profile_picture' => $path]);
        }

        return response()->json(['user' => $user->load(['restaurant', 'ngo'])]);
    }
}
