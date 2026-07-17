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
            // Check database to handle the core_subjects column properly
            // The column already exists in the database, so we're ensuring it's the right type
            
            // For MySQL databases
            if (config('database.default') === 'mysql') {
                // Use raw statement to convert to JSON
                \DB::statement('ALTER TABLE users MODIFY core_subjects JSON NULL');
            }
            // For SQLite, JSON is just stored as TEXT, which is fine
            // For PostgreSQL, similar approach would be used
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // For rollback, convert back to text/varchar
        Schema::table('users', function (Blueprint $table) {
            if (config('database.default') === 'mysql') {
                \DB::statement('ALTER TABLE users MODIFY core_subjects LONGTEXT NULL');
            }
        });
    }
};

