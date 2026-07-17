<?php

namespace App\Http\Controllers;

use App\Models\TutorDocument;
use App\Services\DocumentService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TutorDocumentController extends Controller
{
    protected $documentService;

    public function __construct(DocumentService $documentService)
    {
        $this->documentService = $documentService;
    }

    /**
     * Upload a new document
     */
    public function upload(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'document_type' => 'required|in:SSCE,NCE,Degree,Other',
            'file' => 'required|file|mimes:pdf,jpg,png,jpeg|min:50|max:10240', // 50KB-10MB
        ]);

        try {
            $document = $this->documentService->store(
                $request->file('file'),
                $validated['document_type'],
                auth()->id()
            );

            return response()->json([
                'id' => $document->id,
                'tutor_id' => $document->tutor_id,
                'document_type' => $document->document_type,
                'filename' => $document->filename,
                'status' => $document->status,
                'submitted_at' => $document->submitted_at,
                'message' => 'Document uploaded successfully',
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to upload document',
                'error' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * List authenticated tutor's documents with verification counts
     */
    public function list(Request $request): JsonResponse
    {
        $tutorId = auth()->id();
        $documents = TutorDocument::where('tutor_id', $tutorId)
            ->orderBy('submitted_at', 'desc')
            ->get()
            ->map(function ($doc) {
                return [
                    'id' => $doc->id,
                    'document_type' => $doc->document_type,
                    'filename' => $doc->filename,
                    'status' => $doc->status,
                    'submitted_at' => $doc->submitted_at,
                    'reviewed_at' => $doc->reviewed_at,
                ];
            });

        $verificationStatus = $this->documentService->getVerificationStatus($tutorId);
        $approvedCount = TutorDocument::where('tutor_id', $tutorId)
            ->approved()
            ->count();

        return response()->json([
            'documents' => $documents,
            'verification_status' => $verificationStatus,
            'approved_count' => $approvedCount,
            'total_required' => 2,
        ], 200);
    }

    /**
     * Delete a document (only pending or rejected)
     */
    public function delete($id): JsonResponse
    {
        $document = TutorDocument::findOrFail($id);

        // Authorize user owns this document
        if ($document->tutor_id !== auth()->id()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        // Check if document can be deleted
        if (!$document->canDelete()) {
            return response()->json([
                'message' => 'Cannot delete approved documents',
            ], 422);
        }

        try {
            $this->documentService->delete($id);
            $verificationStatus = $this->documentService->getVerificationStatus(auth()->id());

            return response()->json([
                'message' => 'Document deleted successfully',
                'verification_status' => $verificationStatus,
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete document',
                'error' => $e->getMessage(),
            ], 400);
        }
    }

    /**
     * Download document binary
     */
    public function download($id): \Symfony\Component\HttpFoundation\StreamedResponse|JsonResponse
    {
        $document = TutorDocument::findOrFail($id);

        // Authorize user owns this document
        if ($document->tutor_id !== auth()->id()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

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
     * Get document status details
     */
    public function getStatus($id): JsonResponse
    {
        $document = TutorDocument::findOrFail($id);

        // Authorize user owns this document
        if ($document->tutor_id !== auth()->id()) {
            return response()->json([
                'message' => 'Unauthorized',
            ], 403);
        }

        return response()->json([
            'id' => $document->id,
            'status' => $document->status,
            'document_type' => $document->document_type,
            'submitted_at' => $document->submitted_at,
            'reviewed_at' => $document->reviewed_at,
            'admin_notes' => $document->admin_notes,
        ], 200);
    }
}
