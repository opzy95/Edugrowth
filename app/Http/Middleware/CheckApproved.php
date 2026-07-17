<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckApproved
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Illuminate\Http\Response|\Illuminate\Http\RedirectResponse)  $next
     * @return \Illuminate\Http\Response|\Illuminate\Http\RedirectResponse
     */
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: Not authenticated',
            ], 401);
        }

        // Check if user is approved (assuming there's an 'is_approved' or 'approved_at' field)
        if (isset($user->is_approved) && !$user->is_approved) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: Your account has not been approved yet',
            ], 403);
        }

        if (isset($user->approved_at) && is_null($user->approved_at)) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: Your account has not been approved yet',
            ], 403);
        }

        return $next($request);
    }
}
