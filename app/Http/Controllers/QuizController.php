<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\Lesson;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;

class QuizController extends Controller
{
    /**
     * Create a new quiz for a lesson
     * POST /api/tutor/lessons/{lesson_id}/quizzes
     * 
     * Only one quiz per lesson is allowed
     */
    public function store(Request $request, $lesson_id)
    {
        try {
            $user = Auth::user();

            // Find the lesson
            $lesson = Lesson::find($lesson_id);
            if (!$lesson) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lesson not found',
                ], 404);
            }

            // Verify tutor owns this lesson
            if ($lesson->tutor_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You do not own this lesson',
                ], 403);
            }

            // Check if quiz already exists for this lesson (PREVENT DUPLICATES)
            $existingQuiz = Quiz::where('lesson_id', $lesson_id)->first();
            if ($existingQuiz) {
                return response()->json([
                    'success' => false,
                    'message' => 'A quiz already exists for this lesson. Use PUT to update it instead.',
                    'quiz_id' => $existingQuiz->id,
                ], 409);
            }

            // Validate input
            $validator = Validator::make($request->all(), [
                'title' => 'nullable|string|max:255',
                'duration_minutes' => 'nullable|integer|min:1',
                'passing_score' => 'nullable|integer|min:0|max:100',
                'shuffle_questions' => 'nullable|boolean',
                'questions' => 'required|array|min:1',
                'questions.*.question_text' => 'required|string',
                'questions.*.type' => 'required|in:mcq,boolean,essay',
                'questions.*.points' => 'nullable|integer|min:1',
                'questions.*.options' => 'nullable|array',
                'questions.*.correct_answer' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // Create quiz
            $quiz = Quiz::create([
                'lesson_id' => $lesson_id,
                'title' => $request->input('title', 'Quiz'),
                'duration_minutes' => $request->input('duration_minutes', 30),
                'passing_score' => $request->input('passing_score', 70),
                'shuffle_questions' => $request->input('shuffle_questions', false),
            ]);

            // Add questions
            $questions = $request->input('questions', []);
            foreach ($questions as $q) {
                QuizQuestion::create([
                    'quiz_id' => $quiz->id,
                    'question_text' => $q['question_text'],
                    'type' => $q['type'],
                    'options' => isset($q['options']) ? json_encode($q['options']) : null,
                    'correct_answer' => $q['correct_answer'],
                    'points' => $q['points'] ?? 5,
                    'explanation' => $q['explanation'] ?? null,
                ]);
            }

            // Load with questions
            $quiz->load('questions');

            return response()->json([
                'success' => true,
                'message' => 'Quiz created successfully',
                'quiz' => $this->formatQuizResponse($quiz),
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error creating quiz',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get quiz for a lesson
     * GET /api/tutor/lessons/{lesson_id}/quiz
     */
    public function getByLesson($lesson_id)
    {
        try {
            $user = Auth::user();

            // Find the lesson
            $lesson = Lesson::find($lesson_id);
            if (!$lesson) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lesson not found',
                ], 404);
            }

            // Verify tutor owns this lesson
            if ($lesson->tutor_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You do not own this lesson',
                ], 403);
            }

            // Get quiz
            $quiz = Quiz::where('lesson_id', $lesson_id)
                ->with('questions')
                ->first();

            if (!$quiz) {
                return response()->json([
                    'success' => false,
                    'message' => 'No quiz found for this lesson',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'quiz' => $this->formatQuizResponse($quiz),
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error loading quiz',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get quiz for a lesson (student view)
     * GET /api/student/lessons/{lesson_id}/quiz
     *
     * This returns the quiz and questions for students to take. It does not
     * enforce tutor ownership, but will return 404 if no quiz exists.
     */
    public function getForStudent($lesson_id)
    {
        try {
            // Get quiz by lesson
            $quiz = Quiz::where('lesson_id', $lesson_id)
                ->with('questions')
                ->first();

            if (!$quiz) {
                return response()->json([
                    'success' => false,
                    'message' => 'No quiz found for this lesson',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'quiz' => $this->formatQuizResponse($quiz),
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error loading quiz',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update quiz for a lesson
     * PUT /api/tutor/lessons/{lesson_id}/quizzes
     * 
     * Updates existing quiz or creates one if it doesn't exist (upsert behavior)
     */
    public function update(Request $request, $lesson_id)
    {
        try {
            $user = Auth::user();

            // Find the lesson
            $lesson = Lesson::find($lesson_id);
            if (!$lesson) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lesson not found',
                ], 404);
            }

            // Verify tutor owns this lesson
            if ($lesson->tutor_id !== $user->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: You do not own this lesson',
                ], 403);
            }

            // Validate input
            $validator = Validator::make($request->all(), [
                'title' => 'nullable|string|max:255',
                'duration_minutes' => 'nullable|integer|min:1',
                'passing_score' => 'nullable|integer|min:0|max:100',
                'shuffle_questions' => 'nullable|boolean',
                'questions' => 'required|array|min:1',
                'questions.*.question_text' => 'required|string',
                'questions.*.type' => 'required|in:mcq,boolean,essay',
                'questions.*.points' => 'nullable|integer|min:1',
                'questions.*.options' => 'nullable|array',
                'questions.*.correct_answer' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // Find or create quiz
            $quiz = Quiz::where('lesson_id', $lesson_id)->first();
            
            if (!$quiz) {
                // Create new quiz
                $quiz = Quiz::create([
                    'lesson_id' => $lesson_id,
                    'title' => $request->input('title', 'Quiz'),
                    'duration_minutes' => $request->input('duration_minutes', 30),
                    'passing_score' => $request->input('passing_score', 70),
                    'shuffle_questions' => $request->input('shuffle_questions', false),
                ]);
            } else {
                // Update existing quiz
                $quiz->update([
                    'title' => $request->input('title', $quiz->title),
                    'duration_minutes' => $request->input('duration_minutes', $quiz->duration_minutes),
                    'passing_score' => $request->input('passing_score', $quiz->passing_score),
                    'shuffle_questions' => $request->input('shuffle_questions', $quiz->shuffle_questions),
                ]);

                // Delete old questions
                QuizQuestion::where('quiz_id', $quiz->id)->delete();
            }

            // Add questions
            $questions = $request->input('questions', []);
            foreach ($questions as $q) {
                QuizQuestion::create([
                    'quiz_id' => $quiz->id,
                    'question_text' => $q['question_text'],
                    'type' => $q['type'],
                    'options' => isset($q['options']) ? json_encode($q['options']) : null,
                    'correct_answer' => $q['correct_answer'],
                    'points' => $q['points'] ?? 5,
                    'explanation' => $q['explanation'] ?? null,
                ]);
            }

            // Load with questions
            $quiz->load('questions');

            return response()->json([
                'success' => true,
                'message' => 'Quiz updated successfully',
                'quiz' => $this->formatQuizResponse($quiz),
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error updating quiz',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Grade a quiz answer
     * POST /api/tutor/quiz-answers/{answer_id}/grade
     */
    public function gradeAnswer(Request $request, $answer_id)
    {
        try {
            $user = Auth::user();

            // Validate input
            $validator = Validator::make($request->all(), [
                'score' => 'required|numeric|min:0',
                'feedback' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // TODO: Implement quiz answer grading
            // This would require a QuizAnswer model and submission tracking

            return response()->json([
                'success' => true,
                'message' => 'Answer graded successfully',
                'data' => [
                    'answer_id' => $answer_id,
                    'score' => $request->input('score'),
                    'feedback' => $request->input('feedback'),
                ],
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error grading answer',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Format quiz for API response
     */
    private function formatQuizResponse($quiz)
    {
        return [
            'id' => $quiz->id,
            'lesson_id' => $quiz->lesson_id,
            'title' => $quiz->title,
            'duration_minutes' => $quiz->duration_minutes,
            'passing_score' => $quiz->passing_score,
            'shuffle_questions' => $quiz->shuffle_questions,
            'questions' => $quiz->questions->map(function ($q) {
                return [
                    'id' => $q->id,
                    'question_text' => $q->question_text,
                    'type' => $q->type,
                    'options' => $q->options ? json_decode($q->options, true) : [],
                    'correct_answer' => $q->correct_answer,
                    'points' => $q->points,
                    'explanation' => $q->explanation,
                ];
            })->toArray(),
            'created_at' => $quiz->created_at,
            'updated_at' => $quiz->updated_at,
        ];
    }
}
