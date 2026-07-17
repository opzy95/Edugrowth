<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckDocumentVerification
{
    /**
     * Handle an incoming request.
     * Ensures that the authenticated tutor has at least 2 approved documents
     * to proceed with protected actions (like creating courses).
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

        // Check if user is a tutor
        if ($user->role !== 'tutor') {
            return response()->json([
                'success' => false,
                'message' => 'Forbidden: This action is only available to tutors',
            ], 403);
        }

        // Check if tutor is verified (has 2+ approved documents)
        if (!$user->isVerified()) {
            $approvedCount = $user->getApprovedDocumentCount();
            $remainingRequired = 2 - $approvedCount;

            return response()->json([
                'success' => false,
                'message' => 'Forbidden: Your profile is not yet verified',
                'detail' => "You need to submit and have at least 2 documents approved. Currently approved: $approvedCount. Remaining required: $remainingRequired.",
                'approved_documents' => $approvedCount,
                'required_documents' => 2,
                'verification_status' => 'unverified',
            ], 403);
        }

        return $next($request);
    }
}

