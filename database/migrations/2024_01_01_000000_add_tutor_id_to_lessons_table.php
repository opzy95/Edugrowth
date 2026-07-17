<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddTutorIdToLessonsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('lessons', function (Blueprint $table) {
            // Add tutor_id column if it doesn't exist
            if (!Schema::hasColumn('lessons', 'tutor_id')) {
                $table->foreignId('tutor_id')
                    ->nullable()
                    ->constrained('users')
                    ->onDelete('cascade')
                    ->after('course_id');
            }
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('lessons', function (Blueprint $table) {
            // Drop the foreign key and column if rolling back
            if (Schema::hasColumn('lessons', 'tutor_id')) {
                $table->dropForeignKey(['tutor_id']);
                $table->dropColumn('tutor_id');
            }
        });
    }
}
