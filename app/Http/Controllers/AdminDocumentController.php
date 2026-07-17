<?php

namespace App\Http\Controllers;

use App\Models\TutorDocument;
use App\Models\User;
use App\Services\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminDocumentController extends Controller
{
    protected $documentService;

    public function __construct(DocumentService $documentService)
    {
        $this->documentService = $documentService;
    }

    /**
     * List pending documents for review
     */
    public function listPending(Request $request): JsonResponse
    {
        $perPage = $request->get('per_page', 15);
        $page = $request->get('page', 1);

        $documents = TutorDocument::pending()
            ->with('tutor')
            ->orderBy('submitted_at', 'asc')
            ->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'documents' => $documents->items(),
            'total' => $documents->total(),
            'per_page' => $documents->perPage(),
            'current_page' => $documents->currentPage(),
            'last_page' => $documents->lastPage(),
        ], 200);
    }

    /**
     * Get all documents with optional filtering
     */
    public function listAll(Request $request): JsonResponse
    {
        $query = TutorDocument::with('tutor');

        // Filter by status
        if ($request->has('status')) {
            $status = $request->get('status');
            if (in_array($status, ['pending', 'approved', 'rejected'])) {
                $query->where('status', $status);
            }
        }

        // Filter by document type
        if ($request->has('document_type')) {
            $docType = $request->get('document_type');
            if (in_array($docType, ['SSCE', 'NCE', 'Degree', 'Other'])) {
                $query->where('document_type', $docType);
            }
        }

        // Filter by tutor name or email
        if ($request->has('search')) {
            $search = $request->get('search');
            $query->whereHas('tutor', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Sort
        $sortBy = $request->get('sort_by', 'submitted_at');
        $sortOrder = $request->get('sort_order', 'desc');

        if (in_array($sortBy, ['submitted_at', 'created_at', 'status'])) {
            $query->orderBy($sortBy, strtoupper($sortOrder) === 'ASC' ? 'asc' : 'desc');
        }

        $perPage = $request->get('per_page', 15);
        $documents = $query->paginate($perPage);

        return response()->json([
            'documents' => $documents->items(),
            'total' => $documents->total(),
            'per_page' => $documents->perPage(),
            'current_page' => $documents->currentPage(),
            'last_page' => $documents->lastPage(),
        ], 200);
    }

    /**
     * Get a single document details for review
     */
    public function getDocument($id): JsonResponse
    {
        $document = TutorDocument::with('tutor')->findOrFail($id);

        return response()->json([
            'id' => $document->id,
            'tutor_id' => $document->tutor_id,
            'tutor_name' => $document->tutor->name,
            'tutor_email' => $document->tutor->email,
            'document_type' => $document->document_type,
            'filename' => $document->filename,
            'status' => $document->status,
            'admin_notes' => $document->admin_notes,
            'submitted_at' => $document->submitted_at,
            'reviewed_at' => $document->reviewed_at,
            'file_size' => strlen($document->file_content),
        ], 200);
    }

    /**
     * Download document binary
     */
    public function download($id)
    {
        $document = TutorDocument::findOrFail($id);

        try {
            $fileData = $this->documentService->retrieve($id);

            return response()->download(
                $fileData['path'],
                $document->filename,
                ['Content-Type' => $fileData['mime_type']]
            );
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to download document',
                'error' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Approve a document
     */
    public function approve($id): JsonResponse
    {
        $document = TutorDocument::findOrFail($id);

        if ($document->status !== 'pending') {
            return response()->json([
                'message' => 'Can only approve pending documents',
            ], 422);
        }

        $document->update([
            'status' => 'approved',
            'reviewed_at' => now(),
            'admin_notes' => null,
        ]);

        // Check if tutor is now verified (2+ approved documents)
        $tutor = $document->tutor;
        $approvedCount = $tutor->getApprovedDocumentCount();
        $isNowVerified = $approvedCount >= 2;

        return response()->json([
            'message' => 'Document approved successfully',
            'document_id' => $document->id,
            'tutor_id' => $document->tutor_id,
            'tutor_verified_count' => $approvedCount,
            'tutor_is_verified' => $isNowVerified,
        ], 200);
    }

    /**
     * Reject a document with admin notes
     */
    public function reject(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'admin_notes' => 'required|string|max:500',
        ]);

        $document = TutorDocument::findOrFail($id);

        if ($document->status !== 'pending') {
            return response()->json([
                'message' => 'Can only reject pending documents',
            ], 422);
        }

        $document->update([
            'status' => 'rejected',
            'reviewed_at' => now(),
            'admin_notes' => $validated['admin_notes'],
        ]);

        return response()->json([
            'message' => 'Document rejected successfully',
            'document_id' => $document->id,
            'admin_notes' => $document->admin_notes,
        ], 200);
    }

    /**
     * Filter documents by multiple criteria
     */
    public function filter(Request $request): JsonResponse
    {
        $query = TutorDocument::with('tutor');

        // Build filters array from request
        $filters = [];

        if ($request->has('status') && !empty($request->get('status'))) {
            $statuses = (array) $request->get('status');
            $filters['statuses'] = array_filter($statuses, function ($s) {
                return in_array($s, ['pending', 'approved', 'rejected']);
            });
        }

        if ($request->has('document_type') && !empty($request->get('document_type'))) {
            $types = (array) $request->get('document_type');
            $filters['types'] = array_filter($types, function ($t) {
                return in_array($t, ['SSCE', 'NCE', 'Degree', 'Other']);
            });
        }

        if ($request->has('date_from')) {
            $filters['date_from'] = $request->get('date_from');
        }

        if ($request->has('date_to')) {
            $filters['date_to'] = $request->get('date_to');
        }

        if ($request->has('search')) {
            $filters['search'] = $request->get('search');
        }

        // Apply filters
        if (!empty($filters['statuses'])) {
            $query->whereIn('status', $filters['statuses']);
        }

        if (!empty($filters['types'])) {
            $query->whereIn('document_type', $filters['types']);
        }

        if (!empty($filters['date_from'])) {
            $query->where('submitted_at', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->where('submitted_at', '<=', $filters['date_to']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('tutor', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $perPage = $request->get('per_page', 15);
        $documents = $query->orderBy('submitted_at', 'desc')->paginate($perPage);

        return response()->json([
            'documents' => $documents->items(),
            'filters' => $filters,
            'total' => $documents->total(),
            'per_page' => $documents->perPage(),
            'current_page' => $documents->currentPage(),
            'last_page' => $documents->lastPage(),
        ], 200);
    }

    /**
     * Get document verification statistics
     */
    public function getStats(): JsonResponse
    {
        $pendingCount = TutorDocument::pending()->count();
        $approvedCount = TutorDocument::approved()->count();
        $rejectedCount = TutorDocument::rejected()->count();
        $totalCount = TutorDocument::count();

        $documentTypeStats = TutorDocument::groupBy('document_type')
            ->selectRaw('document_type, count(*) as count')
            ->pluck('count', 'document_type')
            ->toArray();

        $verifiedTutorsCount = User::where('role', 'tutor')->get()->filter(function ($user) {
            return $user->isVerified();
        })->count();

        return response()->json([
            'pending' => $pendingCount,
            'approved' => $approvedCount,
            'rejected' => $rejectedCount,
            'total' => $totalCount,
            'by_document_type' => $documentTypeStats,
            'verified_tutors' => $verifiedTutorsCount,
        ], 200);
    }
}

