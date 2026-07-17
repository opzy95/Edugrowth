<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Add is_approved and approved_at columns for tutor verification
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Add approval columns for tutors
            $table->boolean('is_approved')->default(0)->after('role')->comment('Tutor approval flag (1 = approved by admin, 0 = not approved)');
            $table->timestamp('is_approved_at')->nullable()->after('is_approved')->comment('Timestamp when tutor was approved');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_approved', 'is_approved_at']);
        });
    }
};
