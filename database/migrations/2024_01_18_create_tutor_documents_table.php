<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateTutorDocumentsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tutor_documents', function (Blueprint $table) {
            // Primary key
            $table->id();

            // Foreign key to users table
            $table->foreignId('tutor_id')
                ->constrained('users')
                ->onDelete('cascade');

            // Document type enum
            $table->enum('document_type', ['SSCE', 'NCE', 'Degree', 'Other'])
                ->notNull();

            // File information
            $table->string('filename', 255)->notNull();
            $table->longBlob('file_content')->notNull();

            // Status tracking
            $table->enum('status', ['pending', 'approved', 'rejected'])
                ->default('pending');

            // Admin feedback
            $table->text('admin_notes')->nullable();

            // Timestamps for tracking
            $table->timestamp('submitted_at')
                ->useCurrent();
            $table->timestamp('reviewed_at')
                ->nullable();

            // Standard Laravel timestamps
            $table->timestamps();

            // Indexes for query optimization
            $table->index(['tutor_id', 'status'], 'idx_tutor_status');
            $table->index('status', 'idx_status');
            $table->index('document_type', 'idx_document_type');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('tutor_documents');
    }
}

