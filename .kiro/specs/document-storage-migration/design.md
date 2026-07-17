# Document Storage Migration - Technical Design

## Overview

This design document outlines the migration of document storage from database LONGBLOB columns to Laravel Storage filesystem with support for multiple storage backends (local filesystem or AWS S3). The migration maintains all existing functionality including retrieval, download, preview, and deletion while improving scalability, performance, and maintainability.

### Current State
- Documents stored as LONGBLOB in `tutor_documents.file_content` column
- Documents served directly from database binary data
- Limited to database storage capacity and performance constraints
- All file operations create temporary files for downloads

### Target State
- Documents stored on filesystem using Laravel Storage facade
- Configurable disk backend (local, S3, etc.)
- Directory structure: `documents/{tutor_id}/{document_id}_{filename}`
- Database stores `file_path` VARCHAR reference instead of binary content
- Unified interface for all storage operations
- Support for streaming downloads to handle large files efficiently

### Key Benefits
1. **Scalability**: Unlimited document storage independent of database size
2. **Performance**: Faster retrieval and download with streaming support
3. **Cost Efficiency**: Option to use cheaper cloud storage (S3) vs database storage
4. **Maintainability**: Clear separation of concerns between data and storage layers
5. **Flexibility**: Easy to add new storage backends or switch providers

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Application Layer                      │
│  Controllers, Services, Middleware                       │
└─────────────────────┬───────────────────────────────────┘
                      │
        ┌─────────────┴──────────────┐
        │                            │
┌───────▼─────────────┐    ┌────────▼─────────────┐
│  DocumentService    │    │ FilePathParser       │
│  (NEW Enhanced)     │    │ (NEW Utility)        │
└───────┬─────────────┘    └────────┬─────────────┘
        │                           │
        └────────────┬──────────────┘
                     │
        ┌────────────▼──────────────┐
        │   Laravel Storage Facade   │
        │   (with configuration)     │
        └────────────┬──────────────┘
                     │
        ┌────────────┴──────────────────────┐
        │                                   │
┌───────▼─────────────┐        ┌──────────▼────────┐
│  Local Filesystem   │        │   AWS S3 Bucket   │
│  (Configurable)     │        │  (Configurable)   │
└─────────────────────┘        └───────────────────┘
```

### Data Flow

**Upload Flow:**
```
User Upload → Controller → DocumentService → Validation → FilePathParser
             → Storage::disk()->put() → file_path → Database Store
```

**Download Flow:**
```
User Request → Controller → Authorization → DocumentService 
             → Storage::disk()->get() → Stream Response
```

**Deletion Flow:**
```
User Request → Controller → Authorization → DocumentService 
             → Storage::disk()->delete() → Database Delete
```

---

## Components and Interfaces

### 1. FilePathParser (NEW)

**Purpose**: Parse and extract components from file paths following the convention: `{tutor_id}/{document_id}_{filename}`

**Location**: `app/Utilities/FilePathParser.php`

**Responsibilities**:
- Parse file paths into components (tutor_id, document_id, filename)
- Validate path format and security
- Generate standardized file paths
- Prevent directory traversal attacks

**Key Methods**:
```php
class FilePathParser {
    public static function generatePath(int $tutorId, int $documentId, string $filename): string
    public static function parsePath(string $filePath): array  // Returns ['tutor_id', 'document_id', 'filename']
    public static function extractTutorId(string $filePath): int
    public static function extractDocumentId(string $filePath): int
    public static function extractFilename(string $filePath): string
    public static function isValidPath(string $filePath): bool
}
```

### 2. DocumentService (ENHANCED)

**Location**: `app/Services/DocumentService.php`

**New/Modified Methods**:
- Store operation now uses Storage facade instead of LONGBLOB
- Retrieve operation serves from filesystem instead of creating temp files
- Delete operation removes file from storage
- Added streaming support for large files
- Added file_path management

**Key Changes**:
- Constructor accepts storage disk configuration
- Uses `Storage::disk()` for all file operations
- File path stored in database, not content
- Implements rollback support for failed migrations

### 3. TutorDocument Model (UPDATED)

**Location**: `app/Models/TutorDocument.php`

**Schema Changes**:
- Remove `file_content` LONGBLOB column
- Add `file_path` VARCHAR(255) column
- Add `file_size` integer column (for optimization)
- Add `mime_type` VARCHAR(100) column (for optimization)

**New Relationship Methods**:
```php
public function getFileUrl(): string
public function getStorageDisk(): string
public function fileExists(): bool
public function getFileSize(): int
```

### 4. Storage Configuration (NEW)

**Location**: `config/filesystems.php` (existing, extended)

**Configuration**:
```php
// .env configuration
DOCUMENTS_DISK=local  // or 's3'
DOCUMENTS_DIRECTORY=documents

// For S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=edugrowth-documents
```

---

## Data Models

### TutorDocument Schema (Updated)

```sql
CREATE TABLE tutor_documents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    tutor_id BIGINT NOT NULL,
    document_type ENUM('SSCE', 'NCE', 'Degree', 'Other') NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,          -- NEW: e.g. documents/123/45_resume.pdf
    file_size BIGINT NOT NULL DEFAULT 0,      -- NEW: For optimization
    mime_type VARCHAR(100) NULL,              -- NEW: Cached MIME type
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    admin_notes TEXT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes
    INDEX idx_tutor_status (tutor_id, status),
    INDEX idx_status (status),
    INDEX idx_document_type (document_type),
    INDEX idx_file_path (file_path),
    
    FOREIGN KEY fk_tutor_id (tutor_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### File Path Structure

```
storage/app/documents/
├── {tutor_id}/
│   ├── {document_id}_resume.pdf
│   ├── {document_id}_certificate.jpg
│   └── {document_id}_degree.pdf
└── {another_tutor_id}/
    └── {document_id}_ssce.pdf
```

### Example
- Tutor ID: 42
- Document ID: 156
- Filename: resume.pdf
- **Full Path**: `documents/42/156_resume.pdf`
- **Storage Path**: `storage/app/documents/42/156_resume.pdf` (local)
- **S3 Path**: `s3://edugrowth-documents/documents/42/156_resume.pdf` (S3)

---

## Error Handling

### Upload Errors
- File validation failure → ValidationException with detailed errors
- Storage write failure → StorageException with rollback logic
- Disk space exceeded → StorageException

### Download Errors
- File not found → FileNotFoundException
- Authorization failure → AuthorizationException
- Storage read failure → StorageException

### Migration Errors
- Partial migration → Detailed logging with abort/rollback strategy
- Database update failure → Transaction rollback
- File system failure → Skip document with logging

### Handling Strategy
```php
try {
    // Validate file
    // Store file
    // Save database record
} catch (ValidationException $e) {
    // Return validation errors
} catch (StorageException $e) {
    // Log error
    // Attempt cleanup
    // Notify admin
} catch (\Exception $e) {
    // Generic error handling
}
```

---

## Testing Strategy

### Unit Tests

**FilePathParser Tests**:
- Test path generation with various inputs
- Test path parsing and component extraction
- Test security validation (directory traversal prevention)
- Test edge cases (special characters, long filenames)

**DocumentService Tests** (with mocked Storage facade):
- Test file upload with validation
- Test file retrieval
- Test file deletion
- Test streaming download
- Test error handling

**TutorDocument Model Tests**:
- Test new methods (fileExists, getFileSize, etc.)
- Test relationships
- Test status scopes

### Integration Tests

**Upload Integration**:
- Full upload flow with actual filesystem
- Verify file written to correct location
- Verify database record created
- Verify temporary files cleaned up

**Download Integration**:
- Full download flow
- Verify correct file content served
- Verify MIME type correct
- Verify authorization checked

**Migration Integration**:
- Test migrating subset of documents
- Verify rollback on partial failure
- Test large file handling

### Property-Based Testing

**Property 1: File Path Round Trip**
- *For any* valid tutor ID, document ID, and filename, generating a path and parsing it should return the same components.
- **Validates**: FilePathParser consistency and invertibility

**Property 2: Upload Then Download Preservation**
- *For any* valid document file, uploading then downloading should return identical binary content.
- **Validates**: File storage integrity (round-trip serialization)

**Property 3: Authorization Enforcement**
- *For any* document and unauthorized user, retrieval should be denied.
- **Validates**: Authorization consistency

**Property 4: Deletion Cascade**
- *For any* approved document, attempting deletion should fail, but pending/rejected should succeed.
- **Validates**: Deletion permission logic consistency

**Property 5: Path Security**
- *For any* user-provided input in filename, FilePathParser should prevent directory traversal or path manipulation.
- **Validates**: Security and path isolation

---

## Low-Level Design

### FilePathParser Implementation

```php
namespace App\Utilities;

class FilePathParser
{
    // Path format: documents/{tutor_id}/{document_id}_{filename}
    private const PATH_PATTERN = '/^documents\/(\d+)\/(\d+)_(.+)$/';
    private const SEPARATOR = '/';
    private const ID_SEPARATOR = '_';

    /**
     * Generate a file path for storage
     * 
     * @param int $tutorId
     * @param int $documentId
     * @param string $filename
     * @return string e.g., 'documents/42/156_resume.pdf'
     * @throws InvalidArgumentException
     */
    public static function generatePath(
        int $tutorId,
        int $documentId,
        string $filename
    ): string {
        if ($tutorId <= 0 || $documentId <= 0) {
            throw new \InvalidArgumentException('IDs must be positive integers');
        }

        if (empty($filename)) {
            throw new \InvalidArgumentException('Filename cannot be empty');
        }

        // Sanitize filename - remove path separators and null bytes
        $filename = basename($filename);
        if (strpos($filename, self::ID_SEPARATOR) === 0) {
            throw new \InvalidArgumentException('Filename cannot start with underscore');
        }

        return sprintf('documents/%d/%d_%s', $tutorId, $documentId, $filename);
    }

    /**
     * Parse a file path into components
     * 
     * @param string $filePath
     * @return array ['tutor_id' => int, 'document_id' => int, 'filename' => string]
     * @throws InvalidArgumentException
     */
    public static function parsePath(string $filePath): array
    {
        if (!preg_match(self::PATH_PATTERN, $filePath, $matches)) {
            throw new \InvalidArgumentException("Invalid file path format: {$filePath}");
        }

        return [
            'tutor_id' => (int)$matches[1],
            'document_id' => (int)$matches[2],
            'filename' => $matches[3],
        ];
    }

    /**
     * Extract tutor ID from path
     * 
     * @param string $filePath
     * @return int
     */
    public static function extractTutorId(string $filePath): int
    {
        $parsed = self::parsePath($filePath);
        return $parsed['tutor_id'];
    }

    /**
     * Extract document ID from path
     * 
     * @param string $filePath
     * @return int
     */
    public static function extractDocumentId(string $filePath): int
    {
        $parsed = self::parsePath($filePath);
        return $parsed['document_id'];
    }

    /**
     * Extract filename from path
     * 
     * @param string $filePath
     * @return string
     */
    public static function extractFilename(string $filePath): string
    {
        $parsed = self::parsePath($filePath);
        return $parsed['filename'];
    }

    /**
     * Validate path format and security
     * 
     * @param string $filePath
     * @return bool
     */
    public static function isValidPath(string $filePath): bool
    {
        // Check for directory traversal attempts
        if (strpos($filePath, '..') !== false || 
            strpos($filePath, chr(0)) !== false) {
            return false;
        }

        return (bool)preg_match(self::PATH_PATTERN, $filePath);
    }
}
```

### Enhanced DocumentService Implementation

```php
namespace App\Services;

use App\Models\TutorDocument;
use App\Utilities\FilePathParser;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class DocumentService
{
    protected $validator;
    protected $disk;

    public function __construct(
        DocumentValidator $validator,
        string $disk = 'documents'
    ) {
        $this->validator = $validator;
        $this->disk = $disk;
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
    public function store(
        UploadedFile $file,
        string $documentType,
        int $tutorId
    ): TutorDocument {
        // Validate file
        if (!$this->validator->validate($file)) {
            throw new \Exception(
                $this->validator->getFirstError() ?? 'File validation failed'
            );
        }

        try {
            return DB::transaction(function () use ($file, $documentType, $tutorId) {
                // Create database record first (to get ID)
                $document = TutorDocument::create([
                    'tutor_id' => $tutorId,
                    'document_type' => $documentType,
                    'filename' => $file->getClientOriginalName(),
                    'file_path' => '', // Temporary, will update
                    'file_size' => $file->getSize(),
                    'mime_type' => $file->getMimeType(),
                    'status' => 'pending',
                ]);

                // Generate file path
                $filePath = FilePathParser::generatePath(
                    $tutorId,
                    $document->id,
                    $file->getClientOriginalName()
                );

                // Store file
                Storage::disk($this->disk)->put(
                    $filePath,
                    file_get_contents($file->getPathname())
                );

                // Update document with file path
                $document->update(['file_path' => $filePath]);

                return $document;
            });
        } catch (\Exception $e) {
            // Cleanup on failure
            $this->rollbackStorage($document ?? null);
            throw $e;
        }
    }

    /**
     * Retrieve and stream document
     * 
     * @param int $documentId
     * @return array ['stream' => resource, 'mime_type' => string, 'size' => int]
     * @throws \Exception
     */
    public function retrieve(int $documentId): array
    {
        $document = TutorDocument::findOrFail($documentId);

        if (!$document->fileExists()) {
            throw new \Exception('Document file not found in storage');
        }

        $stream = Storage::disk($this->disk)->readStream($document->file_path);

        return [
            'stream' => $stream,
            'mime_type' => $document->mime_type ?? 'application/octet-stream',
            'size' => $document->file_size,
        ];
    }

    /**
     * Download document with streaming
     * 
     * @param int $documentId
     * @return \Symfony\Component\HttpFoundation\StreamedResponse
     */
    public function download(int $documentId)
    {
        $document = TutorDocument::findOrFail($documentId);

        return Storage::disk($this->disk)->download(
            $document->file_path,
            $document->filename,
            [
                'Content-Type' => $document->mime_type ?? 'application/octet-stream',
                'Content-Length' => $document->file_size,
            ]
        );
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

        if (!$document->canDelete()) {
            throw new \Exception('Cannot delete approved documents');
        }

        try {
            return DB::transaction(function () use ($document) {
                // Delete file from storage
                if ($document->fileExists()) {
                    Storage::disk($this->disk)->delete($document->file_path);
                }

                // Delete database record
                return $document->delete();
            });
        } catch (\Exception $e) {
            throw new \Exception('Failed to delete document: ' . $e->getMessage());
        }
    }

    /**
     * Rollback storage on transaction failure
     * 
     * @param TutorDocument|null $document
     * @return void
     */
    protected function rollbackStorage(?TutorDocument $document): void
    {
        if ($document && $document->file_path && $document->fileExists()) {
            try {
                Storage::disk($this->disk)->delete($document->file_path);
            } catch (\Exception $e) {
                \Log::warning("Failed to cleanup file on rollback: " . $e->getMessage());
            }
        }
    }

    /**
     * Get verification status
     */
    public function getVerificationStatus(int $tutorId): string
    {
        $approvedCount = TutorDocument::where('tutor_id', $tutorId)
            ->approved()
            ->count();

        return $approvedCount >= 2 ? 'verified' : 'unverified';
    }

    /**
     * Get approved document count
     */
    public function getApprovedDocumentCount(int $tutorId): int
    {
        return TutorDocument::where('tutor_id', $tutorId)
            ->approved()
            ->count();
    }
}
```

---

## Migration Strategy

### Database Migration

**Create new migration file**: `database/migrations/2024_XX_XX_migrate_documents_to_filesystem.php`

**Steps**:
1. Add `file_path`, `file_size`, `mime_type` columns to `tutor_documents`
2. Populate new columns from existing `file_content` (using console command)
3. Drop `file_content` column after verification
4. Create indexes on new columns

### Data Migration Command

**Command**: `php artisan documents:migrate-to-storage`

**Algorithm**:
```
1. Start transaction
2. For each document with file_content:
   a. Create temporary file from LONGBLOB
   b. Generate new file path using FilePathParser
   c. Store file using Storage facade
   d. Update document with file_path, file_size, mime_type
   e. If all documents succeed, commit transaction
   f. If error, log and skip (with --continue-on-error flag)
3. Generate migration report
4. Provide rollback instructions
```

**Options**:
- `--batch-size=50`: Process N documents per batch
- `--continue-on-error`: Skip failed documents and continue
- `--verify-after`: Verify all files exist after migration
- `--dry-run`: Preview changes without applying

### Rollback Strategy

**Option 1: Restore from Backup**
- Create database backup before running migration command
- If critical issue detected, restore entire database from backup

**Option 2: Reverse Migration**
- Create reverse migration that copies file_path contents back to LONGBLOB
- Requires files to still exist in storage
- Slower but safer for partial rollback

**Option 3: Hybrid Approach**
- Keep both storage methods active initially
- Gradually migrate traffic from database to filesystem
- After verification period, complete migration

---

## Implementation Roadmap

### Phase 1: Setup and Preparation
1. Create FilePathParser utility class
2. Add storage configuration to `config/filesystems.php`
3. Add environment variables for disk configuration
4. Create database migration file (adds new columns, keeps old temporarily)

### Phase 2: Service Enhancement
1. Enhance DocumentService to use Storage facade
2. Add streaming support for downloads
3. Add file existence validation
4. Add transaction support for atomicity

### Phase 3: Model Updates
1. Update TutorDocument model with new relationships
2. Add file operation methods
3. Update fillable/casts attributes

### Phase 4: Migration Execution
1. Create data migration command
2. Run command to migrate existing documents
3. Verify all files migrated successfully
4. Backup for emergency rollback

### Phase 5: Code Updates and Testing
1. Update controllers to use new streaming methods
2. Update middleware for authorization
3. Add unit and integration tests
4. Update API documentation

### Phase 6: Cleanup and Optimization
1. Remove old `file_content` column
2. Optimize database indexes
3. Setup automated maintenance tasks
4. Monitor storage usage

---

## Configuration

### .env Configuration

```bash
# Storage Configuration
DOCUMENTS_DISK=local
DOCUMENTS_DIRECTORY=documents
DOCUMENTS_TEMP_CLEANUP_HOURS=1

# S3 Configuration (if using S3)
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=your_bucket
AWS_URL=https://your_bucket.s3.amazonaws.com

# File Upload Limits
DOCUMENTS_MAX_FILE_SIZE=10240  # KB
DOCUMENTS_MIN_FILE_SIZE=50      # KB
DOCUMENTS_ALLOWED_TYPES=pdf,jpg,png,jpeg
```

### Disk Configuration (config/filesystems.php)

```php
'disks' => [
    'documents' => [
        'driver' => env('DOCUMENTS_DISK', 'local'),
        'root' => storage_path('app/'.env('DOCUMENTS_DIRECTORY', 'documents')),
        'url' => env('APP_URL').'/storage/'.env('DOCUMENTS_DIRECTORY', 'documents'),
        'visibility' => 'private',
    ],

    's3-documents' => [
        'driver' => 's3',
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION'),
        'bucket' => env('AWS_BUCKET'),
        'url' => env('AWS_URL'),
        'endpoint' => env('AWS_ENDPOINT'),
        'use_path_style_endpoint' => false,
    ],
]
```

---

## Security Considerations

### File Access Control
- All file access goes through controllers with authorization checks
- Storage disk is private (not web-accessible)
- Downloads use response streaming with content-type validation

### Path Security
- FilePathParser prevents directory traversal attacks
- Filenames sanitized using `basename()`
- Path format is strict and validated

### File Validation
- MIME type validation on upload
- File header (magic bytes) validation
- File size limits enforced
- Allowed extensions whitelist

### Data Privacy
- Files stored outside web root
- No direct filesystem access to files
- Authorization middleware on all file endpoints
- Audit logging for sensitive operations

### S3 Security (if used)
- Bucket policies restrict public access
- Signed URLs for temporary access
- Server-side encryption enabled
- Access keys rotated regularly
- Versioning enabled for recovery

---

## Performance Optimizations

### Streaming Downloads
- Large files streamed instead of loaded into memory
- Prevents timeout and memory exhaustion
- Better user experience for large files

### Database Optimization
- New indexes on `file_path` and `status` columns
- Query optimization for file existence checks
- Caching of verification status

### Storage Optimization
- Directory structure by tutor prevents single-directory bloat
- File paths include document ID for uniqueness
- Future: Implement lazy-loading for file lists

### Caching
- Cache verification status (tutor has 2+ approved docs)
- Cache MIME types on document model
- S3: Use CloudFront for frequently accessed files

---

## Updated TutorDocument Model

```php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class TutorDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'document_type',
        'filename',
        'file_path',           // NEW
        'file_size',           // NEW
        'mime_type',           // NEW
        'status',
        'admin_notes',
        'tutor_id',
    ];

    protected $casts = [
        'document_type' => 'string',
        'status' => 'string',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'file_size' => 'integer',
    ];

    /**
     * Belongs to User (Tutor)
     */
    public function tutor()
    {
        return $this->belongsTo(User::class, 'tutor_id');
    }

    /**
     * Scope: Get pending documents
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope: Get approved documents
     */
    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    /**
     * Scope: Get rejected documents
     */
    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    /**
     * Status check methods
     */
    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isApproved(): bool
    {
        return $this->status === 'approved';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    /**
     * Check if document can be deleted
     */
    public function canDelete(): bool
    {
        return $this->status === 'pending' || $this->status === 'rejected';
    }

    /**
     * NEW: Check if file exists in storage
     */
    public function fileExists(): bool
    {
        if (empty($this->file_path)) {
            return false;
        }

        return Storage::disk(config('filesystems.documents_disk', 'local'))
            ->exists($this->file_path);
    }

    /**
     * NEW: Get formatted file size
     */
    public function getFormattedFileSize(): string
    {
        $bytes = $this->file_size;
        $units = ['B', 'KB', 'MB', 'GB'];
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        $bytes /= (1 << (10 * $pow));

        return round($bytes, 2) . ' ' . $units[$pow];
    }

    /**
     * NEW: Get file URL (for display)
     */
    public function getFileUrl(): string
    {
        if (empty($this->file_path)) {
            return '';
        }

        $disk = config('filesystems.documents_disk', 'local');

        if ($disk === 's3') {
            return Storage::disk($disk)->url($this->file_path);
        }

        return route('documents.download', $this->id);
    }

    /**
     * NEW: Get storage disk name
     */
    public function getStorageDisk(): string
    {
        return config('filesystems.documents_disk', 'local');
    }

    /**
     * NEW: Retrieve file content (for streaming)
     */
    public function getFileContent(): string
    {
        if (!$this->fileExists()) {
            throw new \Exception('File not found: ' . $this->file_path);
        }

        return Storage::disk($this->getStorageDisk())
            ->get($this->file_path);
    }

    /**
     * NEW: Get file stream
     */
    public function getFileStream()
    {
        if (!$this->fileExists()) {
            throw new \Exception('File not found: ' . $this->file_path);
        }

        return Storage::disk($this->getStorageDisk())
            ->readStream($this->file_path);
    }
}
```

---

## API Routes

### Tutor Document Routes

```php
// routes/api.php

Route::middleware(['auth:sanctum', 'verified'])->group(function () {
    // Tutor Document Management
    Route::prefix('tutor/documents')->group(function () {
        // Upload new document
        Route::post('/', [TutorDocumentController::class, 'store'])
            ->name('documents.store');

        // List all tutor's documents
        Route::get('/', [TutorDocumentController::class, 'index'])
            ->name('documents.index');

        // Get specific document
        Route::get('/{id}', [TutorDocumentController::class, 'show'])
            ->name('documents.show');

        // Download document
        Route::get('/{id}/download', [TutorDocumentController::class, 'download'])
            ->name('documents.download');

        // Preview document (for images/PDFs)
        Route::get('/{id}/preview', [TutorDocumentController::class, 'preview'])
            ->name('documents.preview');

        // Delete document (pending/rejected only)
        Route::delete('/{id}', [TutorDocumentController::class, 'destroy'])
            ->name('documents.destroy');
    });
});

// Admin Document Routes
Route::middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::prefix('admin/documents')->group(function () {
        // List all documents (all tutors)
        Route::get('/', [AdminDocumentController::class, 'index'])
            ->name('admin.documents.index');

        // Get specific document
        Route::get('/{id}', [AdminDocumentController::class, 'show'])
            ->name('admin.documents.show');

        // Approve document
        Route::patch('/{id}/approve', [AdminDocumentController::class, 'approve'])
            ->name('admin.documents.approve');

        // Reject document
        Route::patch('/{id}/reject', [AdminDocumentController::class, 'reject'])
            ->name('admin.documents.reject');

        // Download document
        Route::get('/{id}/download', [AdminDocumentController::class, 'download'])
            ->name('admin.documents.download');

        // Delete document
        Route::delete('/{id}', [AdminDocumentController::class, 'destroy'])
            ->name('admin.documents.destroy');
    });
});

// Public storage route (protected by private disk)
Route::get('/storage/documents/{path}', [StorageController::class, 'serveDocument'])
    ->where('path', '.*')
    ->middleware(['auth:sanctum'])
    ->name('storage.document');
```

### API Response Formats

**POST /api/tutor/documents - Upload Document**
```json
{
    "message": "Document uploaded successfully",
    "document": {
        "id": 1,
        "tutor_id": 5,
        "document_type": "degree",
        "document_name": "Bachelor's Degree Certificate",
        "file_path": "documents/5/1_certificate.pdf",
        "file_url": "http://localhost:8000/api/storage/documents/5/1_certificate.pdf",
        "file_size": 1048576,
        "mime_type": "application/pdf",
        "status": "pending",
        "uploaded_at": "2024-01-21T15:30:00Z"
    }
}
```

**GET /api/tutor/documents - List All Documents**
```json
{
    "message": "Documents retrieved successfully",
    "data": [
        {
            "id": 1,
            "tutor_id": 5,
            "document_type": "degree",
            "document_name": "Bachelor's Degree",
            "file_path": "documents/5/1_certificate.pdf",
            "file_url": "http://localhost:8000/api/storage/documents/5/1_certificate.pdf",
            "file_size": 1048576,
            "mime_type": "application/pdf",
            "status": "approved",
            "uploaded_at": "2024-01-21T15:30:00Z",
            "approved_at": "2024-01-22T10:00:00Z",
            "admin_notes": "Valid certificate"
        },
        {
            "id": 2,
            "tutor_id": 5,
            "document_type": "ssce",
            "document_name": "SSCE Certificate",
            "file_path": "documents/5/2_ssce.pdf",
            "file_url": "http://localhost:8000/api/storage/documents/5/2_ssce.pdf",
            "file_size": 512000,
            "mime_type": "application/pdf",
            "status": "pending",
            "uploaded_at": "2024-01-21T16:00:00Z",
            "approved_at": null,
            "admin_notes": null
        }
    ],
    "summary": {
        "total": 2,
        "approved": 1,
        "pending": 1,
        "rejected": 0,
        "has_minimum_documents": true
    }
}
```

**GET /api/tutor/documents/{id} - Get Specific Document**
```json
{
    "message": "Document retrieved successfully",
    "data": {
        "id": 1,
        "tutor_id": 5,
        "document_type": "degree",
        "document_name": "Bachelor's Degree",
        "file_path": "documents/5/1_certificate.pdf",
        "file_url": "http://localhost:8000/api/storage/documents/5/1_certificate.pdf",
        "file_size": 1048576,
        "mime_type": "application/pdf",
        "status": "approved",
        "uploaded_at": "2024-01-21T15:30:00Z",
        "approved_at": "2024-01-22T10:00:00Z",
        "admin_notes": "Valid certificate"
    }
}
```

**GET /api/tutor/documents/{id}/download - Download Document**
- Returns streamed file with appropriate headers:
  - `Content-Type`: Based on MIME type (e.g., `application/pdf`)
  - `Content-Disposition`: `attachment; filename="Bachelor's Degree.pdf"`
  - `Content-Length`: File size in bytes

**GET /api/tutor/documents/{id}/preview - Preview Document**
```json
{
    "id": 1,
    "filename": "Bachelor's Degree.pdf",
    "file_size": 1048576,
    "formatted_size": "1.00 MB",
    "mime_type": "application/pdf",
    "status": "pending",
    "submitted_at": "2024-01-21T15:30:00Z",
    "file_url": "http://localhost:8000/api/storage/documents/5/1_certificate.pdf",
    "preview_available": true
}
```

**DELETE /api/tutor/documents/{id} - Delete Document**
```json
{
    "message": "Document deleted successfully",
    "success": true
}
```

**PATCH /api/admin/documents/{id}/approve - Approve Document**
```json
{
    "message": "Document approved successfully",
    "document": {
        "id": 1,
        "status": "approved",
        "approved_at": "2024-01-22T10:00:00Z",
        "admin_notes": "Valid certificate"
    }
}
```

**PATCH /api/admin/documents/{id}/reject - Reject Document**
```json
{
    "message": "Document rejected successfully",
    "document": {
        "id": 1,
        "status": "rejected",
        "approved_at": "2024-01-22T10:00:00Z",
        "admin_notes": "Certificate expired"
    }
}
```

---

## Updated Controllers

### TutorDocumentController (Key Changes)

```php
public function download($id): \Symfony\Component\HttpFoundation\StreamedResponse|JsonResponse
{
    $document = TutorDocument::findOrFail($id);

    // Authorization
    if ($document->tutor_id !== auth()->id()) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    try {
        // Use DocumentService for streaming download
        return app(DocumentService::class)->download($id);
    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Failed to download document',
            'error' => $e->getMessage(),
        ], 400);
    }
}

public function preview($id): JsonResponse
{
    $document = TutorDocument::findOrFail($id);

    if ($document->tutor_id !== auth()->id()) {
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    return response()->json([
        'id' => $document->id,
        'filename' => $document->filename,
        'file_size' => $document->file_size,
        'formatted_size' => $document->getFormattedFileSize(),
        'mime_type' => $document->mime_type,
        'url' => $document->getFileUrl(),
        'status' => $document->status,
    ]);
}
```

### AdminDocumentController (Key Changes)

```php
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
        'file_size' => $document->file_size,
        'formatted_size' => $document->getFormattedFileSize(),
        'mime_type' => $document->mime_type,
        'status' => $document->status,
        'admin_notes' => $document->admin_notes,
        'submitted_at' => $document->submitted_at,
        'reviewed_at' => $document->reviewed_at,
        'file_exists' => $document->fileExists(),  // NEW: Verify file existence
    ], 200);
}

public function download($id)
{
    $document = TutorDocument::findOrFail($id);

    try {
        return app(DocumentService::class)->download($id);
    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Failed to download document',
            'error' => $e->getMessage(),
        ], 400);
    }
}
```

---

## API Response Changes

### Before (with LONGBLOB)
```json
{
    "documents": [
        {
            "id": 1,
            "filename": "resume.pdf",
            "status": "pending",
            "submitted_at": "2024-01-20T10:30:00Z"
        }
    ]
}
```

### After (with file_path)
```json
{
    "documents": [
        {
            "id": 1,
            "filename": "resume.pdf",
            "file_size": 1048576,
            "formatted_size": "1.00 MB",
            "mime_type": "application/pdf",
            "status": "pending",
            "submitted_at": "2024-01-20T10:30:00Z",
            "file_path": "documents/42/1_resume.pdf",
            "download_url": "/api/documents/1/download"
        }
    ]
}
```

---

## Monitoring and Maintenance

### Database Monitoring
- Track file_path column fill rate
- Monitor storage disk usage
- Alert on missing files in database

### File System Monitoring
- Monitor disk space usage
- Alert on orphaned files (in storage but not in database)
- Track file system errors

### Application Monitoring
- Monitor DocumentService performance
- Track upload/download success rates
- Alert on storage exceptions

### Maintenance Tasks

**Cleanup Orphaned Files**:
```php
// Command: php artisan documents:cleanup-orphaned
Artisan::call('documents:cleanup-orphaned', [
    '--dry-run' => false,
    '--days' => 30,
]);
```

**Verify File Integrity**:
```php
// Command: php artisan documents:verify-integrity
Artisan::call('documents:verify-integrity', [
    '--repair' => false,
    '--batch-size' => 50,
]);
```

---

## Conclusion

This design provides a comprehensive migration path from database-stored documents to filesystem-based storage while maintaining backward compatibility and providing robust error handling. The modular design allows for incremental implementation and testing at each phase.

Key design decisions:
1. **FilePathParser** ensures consistent, secure path generation
2. **Enhanced DocumentService** provides unified interface regardless of storage backend
3. **Streaming downloads** handle large files efficiently
4. **Transaction-based storage** ensures atomicity
5. **Flexible configuration** supports multiple storage backends
6. **Comprehensive testing strategy** ensures reliability

