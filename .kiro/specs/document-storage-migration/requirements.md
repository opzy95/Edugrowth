# Requirements Document: Document Storage Migration

## Introduction

This document specifies the requirements for migrating document storage from a database LONGBLOB column to Laravel Storage file system. The system currently stores tutor qualification documents as binary data in the `tutor_documents.file_content` column. The migration will move all files to the local file system (configurable disk), store file paths in the database, and maintain all existing functionality while improving performance, storage efficiency, and maintainability.

## Glossary

- **TutorDocument**: Model representing a tutor's qualification document (SSCE, NCE, Degree, or Other)
- **File_Path**: String representation of the relative path to a stored file on the configured Storage disk
- **Storage_Disk**: Laravel Storage abstraction layer (local, s3, etc.) configured in filesystems.php
- **Document_Directory**: Organizational folder structure for stored files, following pattern `documents/{tutor_id}/`
- **Migration**: Process of moving existing documents from database LONGBLOB to file system
- **DocumentService**: Service class handling document operations (store, retrieve, delete)
- **Tutor_ID**: Foreign key identifier linking documents to users table
- **File_Content**: Binary data currently stored as LONGBLOB in database
- **Authorization**: Verification that requesting user owns the document or has admin role
- **Temporary_File**: File created on-demand for download operations

## Requirements

### Requirement 1: Store Documents Using Laravel Storage

**User Story:** As a developer, I want documents to be stored using Laravel Storage facade, so that I can easily switch storage backends and manage files consistently.

#### Acceptance Criteria

1. THE DocumentService SHALL use Laravel Storage facade to write files to configured disk
2. THE Storage_Disk SHALL default to 'local' but be configurable via `.env` or `config/filesystems.php`
3. WHEN a document is uploaded, THE DocumentService SHALL store the file to `documents/{tutor_id}/{unique_filename}`
4. THE File_Path SHALL be stored in the database instead of binary content
5. THE DocumentService SHALL generate unique filenames using timestamp and hash to prevent collisions
6. WHEN retrieving a document, THE DocumentService SHALL read from Storage disk using File_Path

### Requirement 2: Organize Stored Documents in Directory Structure

**User Story:** As an administrator, I want documents organized by tutor ID, so that I can easily manage and locate documents.

#### Acceptance Criteria

1. THE Storage_Directory_Structure SHALL use pattern `documents/{tutor_id}/{document_id}_{filename}`
2. WHEN storing a document, THE File_Path SHALL reflect the tutor_id and include document_id for uniqueness
3. THE Tutor_ID directory SHALL be created automatically if it does not exist
4. WHILE documents are stored, THE Original_Filename SHALL be preserved for download operations
5. THE File_Path SHALL be deterministic and consistent for the same document

### Requirement 3: Update Database Schema

**User Story:** As a developer, I want the database schema updated to store file paths, so that the schema matches the new storage approach.

#### Acceptance Criteria

1. A migration SHALL replace the `file_content` LONGBLOB column with `file_path` VARCHAR column
2. THE `file_path` column SHALL be NOT NULL and indexed for efficient queries
3. A new `mime_type` column SHALL be added to store the MIME type (optional but recommended)
4. WHEN the migration runs, THE New_Schema SHALL maintain backwards compatibility in code structure
5. THE Existing_Columns (tutor_id, document_type, status, etc.) SHALL remain unchanged

### Requirement 4: Migrate Existing Documents from Database to Storage

**User Story:** As a system administrator, I want existing documents migrated from database to file system, so that all documents use the new storage approach.

#### Acceptance Criteria

1. A data migration command SHALL read all tutor_documents with file_content
2. FOR EACH document, THE Migrator SHALL extract file_content and write to Storage using file_path
3. WHEN migration succeeds, THE Database_Record SHALL be updated with file_path and file_content set to NULL
4. IF a document fails to migrate, THE Process SHALL log the failure and continue processing other documents
5. THE Migration_Process SHALL provide a summary report of successful and failed migrations
6. WHEN all documents are migrated, THE File_Content column SHALL be safely marked for removal

### Requirement 5: Maintain Document Retrieval and Download Functionality

**User Story:** As a tutor, I want to download my documents with the same user experience, so that the migration is transparent to me.

#### Acceptance Criteria

1. WHEN a tutor requests document download, THE DocumentService SHALL retrieve file from Storage using file_path
2. THE Download_Response SHALL include correct Content-Type header based on file extension
3. THE Download_Response SHALL include correct Content-Disposition header with original filename
4. WHEN a tutor accesses a document preview, THE System SHALL stream the file content correctly
5. THE Download_Performance SHALL not degrade compared to previous implementation

### Requirement 6: Implement File Deletion from Storage

**User Story:** As a tutor, I want my deleted documents removed from storage, so that disk space is freed and privacy is maintained.

#### Acceptance Criteria

1. WHEN a document is deleted, THE DocumentService SHALL delete the file from Storage disk
2. IF Storage file deletion fails, THE Database record deletion SHALL be rolled back
3. WHEN admin deletes a document, THE File_From_Storage SHALL also be deleted
4. THE Deletion_Process SHALL handle cases where file no longer exists gracefully
5. WHILE user is viewing document list, DELETED documents SHALL not appear in results

### Requirement 7: Ensure Authorization for File Access

**User Story:** As an administrator, I want only authorized users to access files, so that documents remain private and secure.

#### Acceptance Criteria

1. WHEN a tutor requests document download, THE System SHALL verify tutor_id matches auth user or user is admin
2. IF Authorization_Check fails, THE Download_Request SHALL return 403 Forbidden
3. THE DocumentController SHALL perform authorization before retrieving file_path from database
4. WHILE accessing files via Storage, THE Authorization_Middleware SHALL enforce access control
5. THE File_System_Storage SHALL not expose files directly (require controller access)

### Requirement 8: Handle File Upload with Storage

**User Story:** As a tutor, I want to upload documents that are stored reliably, so that my qualifications are preserved.

#### Acceptance Criteria

1. WHEN a file is uploaded, THE DocumentService SHALL validate the file before storing to Storage
2. THE File_Validation SHALL check file size (50KB-10MB) and MIME type (pdf, jpg, png, jpeg)
3. AFTER Validation_Success, THE File SHALL be written to Storage disk
4. WHEN write to Storage succeeds, THE Database_Record SHALL be created with file_path
5. IF write to Storage fails, THE Upload_Process SHALL fail with appropriate error message
6. THE Temporary_Upload_Files SHALL not be created (store directly from request)

### Requirement 9: Support Configuration of Storage Disk

**User Story:** As a deployment engineer, I want to configure the storage disk via environment variables, so that I can use different backends (local, S3, etc.) per environment.

#### Acceptance Criteria

1. THE DocumentService SHALL read Storage_Disk configuration from `config/filesystems.php`
2. WHEN `DOCUMENT_STORAGE_DISK` environment variable is set, THE System SHALL use that disk
3. WHERE `DOCUMENT_STORAGE_DISK` is not set, THE System SHALL default to 'local' disk
4. THE Configuration_Change SHALL not require code changes, only .env updates
5. WHEN Disk_Configuration changes, THE New_Documents SHALL use the new disk immediately

### Requirement 10: Ensure Data Consistency During Migration

**User Story:** As a system administrator, I want the migration process to be safe, so that no documents are lost and data remains consistent.

#### Acceptance Criteria

1. THE Migration_Process SHALL lock affected records to prevent concurrent modifications
2. WHEN a document has already been migrated, THE Process SHALL skip re-migration
3. WHILE migration runs, THE Application_Code SHALL continue to work with both old and new storage
4. WHEN migration completes, THE All_Accessed_Documents SHALL use file_path correctly
5. THE Rollback_Plan SHALL allow reverting migrated documents if needed during testing

### Requirement 11: Handle Large Files Efficiently

**User Story:** As a system operator, I want large files handled efficiently, so that memory usage is optimized and downloads remain fast.

#### Acceptance Criteria

1. WHEN storing a large file (>5MB), THE DocumentService SHALL not load entire file into memory
2. THE File_Storage_Operation SHALL use streaming when available
3. WHEN downloading a large file, THE Response SHALL use streaming to client
4. THE Temporary_File_Creation SHALL be eliminated, files served directly from Storage
5. WHILE serving large files, THE Server_Memory SHALL not exceed reasonable limits

### Requirement 12: Maintain Approval Workflow Unchanged

**User Story:** As an admin, I want the document approval workflow to continue working, so that tutor verification process is not disrupted.

#### Acceptance Criteria

1. WHEN admin approves a document, THE File SHALL remain accessible in Storage
2. WHEN admin rejects a document, THE File_Content SHALL remain in Storage until deletion
3. THE Approval_Status (pending/approved/rejected) SHALL not affect file accessibility in Storage
4. WHILE document_status changes, THE File_Path in database SHALL not change
5. THE Admin_Endpoints for document review and approval SHALL work without modification

### Requirement 13: Support Document Preview Functionality

**User Story:** As a tutor, I want to preview documents before submission, so that I can verify correct file was uploaded.

#### Acceptance Criteria

1. WHEN a tutor requests document preview, THE System SHALL retrieve file from Storage
2. WHEN Preview_Request is made, THE File SHALL be served with appropriate Content-Type for browser rendering
3. THE Preview_Stream SHALL support PDF and image files (jpg, png)
4. WHILE preview is loading, THE Application_Code SHALL handle file not found errors gracefully
5. THE Preview_Functionality SHALL not require temporary file creation

### Requirement 14: Implement Rollback Strategy for Failed Migrations

**User Story:** As a system administrator, I want to rollback the migration if issues arise, so that documents remain accessible during the transition.

#### Acceptance Criteria

1. WHEN a critical error occurs during migration, THE Process SHALL provide clear rollback instructions
2. THE Rollback_Process SHALL restore file_content from backup if database is still intact
3. WHERE Migration_Logs exist, THE Administrator SHALL be able to identify which documents failed
4. DURING Rollback, THE Application_Code SHALL handle both old and new storage temporarily
5. WHEN rollback completes, THE System SHALL return to previous state with all documents accessible

### Requirement 15: Create Parser for File Path Components

**User Story:** As a developer, I want a reliable way to parse file paths, so that I can extract document ID and filename for various operations.

#### Acceptance Criteria

1. THE FilePathParser SHALL parse paths in format `documents/{tutor_id}/{document_id}_{original_filename}`
2. WHEN parsing a valid file path, THE Parser SHALL extract tutor_id, document_id, and filename components
3. WHEN FilePathParser receives an invalid path format, THE Parser SHALL return descriptive error
4. THE Pretty_Printer SHALL reconstruct file paths from component parts
5. FOR ALL valid file paths, parsing then printing then parsing SHALL produce an equivalent result (round-trip property)
6. THE FilePathParser SHALL sanitize filename components to prevent directory traversal

