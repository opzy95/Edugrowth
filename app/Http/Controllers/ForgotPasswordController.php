<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\PasswordResetCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Hash;

class ForgotPasswordController extends Controller
{
    /**
     * Send reset code to email
     */
    public function sendResetCode(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
        ]);

        // Check if email exists
        $user = User::where('email', $validated['email'])->first();
        if (!$user) {
            return response()->json(['error' => 'Email not registered'], 404);
        }

        // Generate 6-digit code
        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        // Clear any existing codes for this email
        PasswordResetCode::where('email', $validated['email'])->delete();

        // Store code with 15-minute expiry
        PasswordResetCode::create([
            'email' => $validated['email'],
            'code' => $code,
            'expires_at' => now()->addMinutes(15),
        ]);

        // Send email with code (or return code in development)
        try {
            // In production, configure a mail driver (e.g., Mailtrap, SendGrid)
            // For now, we'll return the code in development mode
            if (config('app.debug')) {
                // Development mode: return code for testing
                return response()->json([
                    'message' => 'Reset code sent to your email',
                    'email' => $validated['email'],
                    'code' => $code, // Only in development for testing
                ]);
            } else {
                // Production mode: send via email
                Mail::raw("Your password reset code is: {$code}\n\nThis code expires in 15 minutes.", function ($message) use ($validated) {
                    $message->to($validated['email'])
                        ->subject('Password Reset Code - EduGrowth');
                });

                return response()->json([
                    'message' => 'Reset code sent to your email',
                    'email' => $validated['email'],
                ]);
            }
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to send email: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Verify reset code
     */
    public function verifyCode(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'code' => 'required|digits:6',
        ]);

        // Check if code exists and is valid
        $resetCode = PasswordResetCode::where('email', $validated['email'])
            ->where('code', $validated['code'])
            ->first();

        if (!$resetCode) {
            return response()->json(['error' => 'Invalid or expired code'], 401);
        }

        // Check if code is expired
        if (now()->isAfter($resetCode->expires_at)) {
            $resetCode->delete();
            return response()->json(['error' => 'Code has expired'], 401);
        }

        return response()->json([
            'message' => 'Code verified successfully',
            'verified' => true,
        ]);
    }

    /**
     * Reset password
     */
    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'code' => 'required|digits:6',
            'password' => 'required|min:8|confirmed',
        ]);

        // Verify code first
        $resetCode = PasswordResetCode::where('email', $validated['email'])
            ->where('code', $validated['code'])
            ->first();

        if (!$resetCode) {
            return response()->json(['error' => 'Invalid or expired code'], 401);
        }

        // Check if code is expired
        if (now()->isAfter($resetCode->expires_at)) {
            $resetCode->delete();
            return response()->json(['error' => 'Code has expired'], 401);
        }

        // Update user password
        try {
            $user = User::where('email', $validated['email'])->first();
            if (!$user) {
                return response()->json(['error' => 'User not found'], 404);
            }

            $user->update([
                'password' => Hash::make($validated['password']),
            ]);

            // Delete used code
            $resetCode->delete();

            return response()->json([
                'message' => 'Password reset successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to reset password'], 500);
        }
    }
}
