<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Add tutor profile fields
            $table->string('first_name')->nullable()->after('name');
            $table->string('last_name')->nullable()->after('first_name');
            $table->string('title')->nullable()->after('last_name');
            $table->text('biography')->nullable()->after('title');
            $table->string('location')->nullable()->after('biography');
            $table->string('phone')->nullable()->after('location');
            $table->string('avatar_url')->nullable()->after('phone');
            
            // Add education level field
            $table->enum('education_level', ['basic', 'secondary'])->nullable()->after('avatar_url');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'first_name',
                'last_name',
                'title',
                'biography',
                'location',
                'phone',
                'avatar_url',
                'education_level',
            ]);
        });
    }
};
