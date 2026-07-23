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
        Schema::create('live_classes', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('course_id');
            $table->unsignedBigInteger('tutor_id');
            $table->datetime('scheduled_at');
            $table->enum('status', ['scheduled', 'live', 'ended'])->default('scheduled');
            $table->string('meeting_room')->unique();
            $table->text('description')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('course_id')
                ->references('id')
                ->on('courses')
                ->onDelete('cascade');

            $table->foreign('tutor_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');

            // Indexes for quick queries
            $table->index('course_id');
            $table->index('tutor_id');
            $table->index('status');
            $table->index('scheduled_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('live_classes');
    }
};
