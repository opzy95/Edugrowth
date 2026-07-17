<?php

namespace App\Services;

use App\Models\TutorDocument;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * DocumentService
 * Handles document file operations and verification status
 */
class DocumentService
{
    protected $validator;
    protected $tempDir = 'storage/temp';

    public function __construct(DocumentValidator $validator)
    {
        $this->validator = $validator;
    }

    /**
     * Store uploaded document
     * 
     * @param UploadedFile $file
     * @param string $documentType
     * @param int $tutorId
     * @return TutorDocument
     * @throws \Exception
     */
    public function store(UploadedFile $file, string $documentType, int $tutorId): TutorDocument
    {
        // Validate file
        if (!$this->validator->validate($file)) {
            throw new \Exception($this->validator->getFirstError() ?? 'File validation failed');
        }

        // Read file content as binary
        $fileContent = file_get_contents($file->getPathname());

        if ($fileContent === false) {
            throw new \Exception('Failed to read file content');
        }

        // Create document record
        $document = TutorDocument::create([
            'tutor_id' => $tutorId,
            'document_type' => $documentType,
            'filename' => $file->getClientOriginalName(),
            'file_content' => $fileContent,
            'status' => 'pending',
        ]);

        return $document;
    }

    /**
     * Retrieve document binary content
     * 
     * @param int $documentId
     * @return array ['path' => string, 'mime_type' => string]
     * @throws \Exception
     */
    public function retrieve(int $documentId): array
    {
        $document = TutorDocument::findOrFail($documentId);

        // Create temporary file with binary content
        $tempPath = $this->createTempFile(
            $document->file_content,
            $document->filename
        );

        return [
            'path' => $tempPath,
            'mime_type' => $this->getMimeType($document->filename),
        ];
    }

    /**
     * Delete document
     * 
     * @param int $documentId
     * @return bool
     * @throws \Exception
     */
    public function delete(int $documentId): bool
    {
        $document = TutorDocument::findOrFail($documentId);

        // Only allow deletion of pending or rejected documents
        if (!$document->canDelete()) {
            throw new \Exception('Cannot delete approved documents');
        }

        return $document->delete();
    }

    /**
     * Get document verification status for tutor
     * 
     * @param int $tutorId
     * @return string 'verified' or 'unverified'
     */
    public function getVerificationStatus(int $tutorId): string
    {
        $approvedCount = TutorDocument::where('tutor_id', $tutorId)
            ->approved()
            ->count();

        return $approvedCount >= 2 ? 'verified' : 'unverified';
    }

    /**
     * Get approved document count for tutor
     * 
     * @param int $tutorId
     * @return int
     */
    public function getApprovedDocumentCount(int $tutorId): int
    {
        return TutorDocument::where('tutor_id', $tutorId)
            ->approved()
            ->count();
    }

    /**
     * Create temporary file from binary content
     * 
     * @param string $content
     * @param string $originalFilename
     * @return string
     * @throws \Exception
     */
    protected function createTempFile(string $content, string $originalFilename): string
    {
        // Ensure temp directory exists
        if (!File::exists($this->tempDir)) {
            File::makeDirectory($this->tempDir, 0755, true);
        }

        // Generate unique filename
        $tempFilename = uniqid('doc_', true) . '_' . basename($originalFilename);
        $tempPath = $this->tempDir . '/' . $tempFilename;

        // Write binary content to temporary file
        if (file_put_contents($tempPath, $content) === false) {
            throw new \Exception('Failed to create temporary file');
        }

        return $tempPath;
    }

    /**
     * Get MIME type based on file extension
     * 
     * @param string $filename
     * @return string
     */
    protected function getMimeType(string $filename): string
    {
        $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));

        $mimeTypes = [
            'pdf' => 'application/pdf',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
        ];

        return $mimeTypes[$extension] ?? 'application/octet-stream';
    }

    /**
     * Clean up old temporary files
     * 
     * @return int Number of files deleted
     */
    public function cleanupTempFiles(): int
    {
        if (!File::exists($this->tempDir)) {
            return 0;
        }

        $files = File::files($this->tempDir);
        $deleted = 0;
        $oneHourAgo = time() - 3600; // 1 hour

        foreach ($files as $file) {
            if (filemtime($file->getPathname()) < $oneHourAgo) {
                if (File::delete($file->getPathname())) {
                    $deleted++;
                }
            }
        }

        return $deleted;
    }
}
