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
        Schema::create('live_attendance', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('live_class_id');
            $table->unsignedBigInteger('student_id');
            $table->datetime('joined_at');
            $table->datetime('left_at')->nullable();
            $table->timestamps();

            // Foreign key constraints
            $table->foreign('live_class_id')
                ->references('id')
                ->on('live_classes')
                ->onDelete('cascade');

            $table->foreign('student_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');

            // Unique constraint: one attendance record per student per live class
            $table->unique(['live_class_id', 'student_id']);

            // Indexes for quick queries
            $table->index('live_class_id');
            $table->index('student_id');
            $table->index('joined_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('live_attendance');
    }
};
