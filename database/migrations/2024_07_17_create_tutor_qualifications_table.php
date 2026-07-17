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
        Schema::create('tutor_qualifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tutor_id')->constrained('users')->onDelete('cascade');
            $table->string('degree')->comment('Degree name (e.g., PhD in Mathematics)');
            $table->string('institution')->nullable()->comment('University or institution name');
            $table->string('year')->nullable()->comment('Graduation year');
            $table->timestamps();
            
            // Index for faster lookups
            $table->index('tutor_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tutor_qualifications');
    }
};
