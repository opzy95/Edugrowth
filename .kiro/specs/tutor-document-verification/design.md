# Design Document: Tutor Document Verification System

## 1. Overview

The Tutor Document Verification System enables tutors to submit educational credential documents for administrative review and approval. The system enforces a minimum 2-document requirement for verification status, stores document binaries directly in the database, and provides intuitive UI for both tutors and admins to manage the verification workflow.

### Key Features:
- Multi-document upload with type categorization (SSCE, NCE, Degree, Other)
- Binary document storage in database
- Admin review and approval/rejection workflow
- Automatic verification badge calculation (2+ approved documents = verified)
- Resubmission support for rejected documents
- Document deletion for unverified/rejected documents
- Tutor profile integration with verification badge

---

## 2. Architecture

### System Components

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend Layer                       │
├─────────────────────────────────────────────────────────┤
│ • TutorDocuments.vue (document management)              │
│ • TutorSettings.vue (settings with docs tab)            │
│ • TutorProfile.vue (profile with verification badge)    │
│ • AdminDocumentVerification.vue (admin panel)           │
│ • documentservice.js (API client)                       │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                   API Layer (Laravel)                   │
├─────────────────────────────────────────────────────────┤
│ • TutorDocumentController                               │
│ • AdminDocumentController                               │
│ • Routes (tutor & admin endpoints)                      │
│ • CheckDocumentVerification Middleware                  │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Business Logic Layer                    │
├─────────────────────────────────────────────────────────┤
│ • TutorDocumentService                                  │
│ • AdminDocumentService                                  │
│ • DocumentValidator                                     │
│ • VerificationStatusCalculator                          │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Data Access Layer                       │
├─────────────────────────────────────────────────────────┤
│ • TutorDocument Model                                   │
│ • User Model (extended with relationships)              │
│ • tutor_documents table                                 │
└─────────────────────────────────────────────────────────┘
```

### Component Interactions

1. **Frontend → API**: Vue components send HTTP requests through documentservice.js
2. **API → Services**: Controllers delegate business logic to service classes
3. **Services → Models**: Services use Eloquent models for database operations
4. **Middleware**: CheckDocumentVerification validates user permissions before action execution

---

## 3. Database Schema

### tutor_documents Table

```sql
CREATE TABLE tutor_documents (
    id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    tutor_id BIGINT UNSIGNED NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type ENUM('SSCE', 'NCE', 'Degree', 'Other') NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_content LONGBLOB NOT NULL,  -- Binary file data
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    admin_notes TEXT NULL,  -- Optional rejection reason or feedback
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_tutor_status (tutor_id, status),
    INDEX idx_status (status),
    INDEX idx_document_type (document_type)
);
```

### Key Columns:
- **id**: Unique document identifier
- **tutor_id**: Foreign key to users table
- **document_type**: Classification of credential (SSCE, NCE, Degree, Other)
- **filename**: Original filename uploaded by tutor
- **file_content**: Binary blob of actual file (PDF/JPG/PNG/JPEG)
- **status**: Current state (pending, approved, rejected)
- **admin_notes**: Rejection reason or feedback for resubmission
- **submitted_at**: When tutor uploaded the document
- **reviewed_at**: When admin reviewed the document

---

## 4. API Endpoints

### Tutor Endpoints

#### 4.1 Upload Document
```
POST /api/tutor/documents/upload
Content-Type: multipart/form-data

Request Body:
{
    "document_type": "Degree",  // SSCE, NCE, Degree, Other
    "file": <binary file>
}

Response (201):
{
    "id": 1,
    "tutor_id": 5,
    "document_type": "Degree",
    "filename": "degree_2024.pdf",
    "status": "pending",
    "submitted_at": "2024-01-15T10:30:00Z",
    "message": "Document uploaded successfully"
}

Errors:
- 400: Invalid file format or size
- 401: Unauthorized (not authenticated)
- 403: Forbidden (not a tutor)
```

#### 4.2 List Tutor's Documents
```
GET /api/tutor/documents

Response (200):
{
    "documents": [
        {
            "id": 1,
            "document_type": "Degree",
            "filename": "degree_2024.pdf",
            "status": "approved",
            "submitted_at": "2024-01-15T10:30:00Z",
            "reviewed_at": "2024-01-16T14:20:00Z"
        },
        {
            "id": 2,
            "document_type": "SSCE",
            "filename": "ssce_2024.pdf",
            "status": "pending",
            "submitted_at": "2024-01-16T09:00:00Z",
            "reviewed_at": null
        }
    ],
    "verification_status": "unverified",  // unverified, verified
    "approved_count": 1,
    "total_required": 2
}

Errors:
- 401: Unauthorized
- 403: Forbidden
```

#### 4.3 Download Document
```
GET /api/tutor/documents/{id}/download

Response (200):
[Binary file content with appropriate Content-Type header]

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden (not document owner)
```

#### 4.4 Delete Document
```
DELETE /api/tutor/documents/{id}

Response (200):
{
    "message": "Document deleted successfully",
    "verification_status": "unverified"
}

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden (cannot delete approved documents)
- 422: Invalid operation (document is approved)
```

#### 4.5 Get Document Status
```
GET /api/tutor/documents/{id}/status

Response (200):
{
    "id": 1,
    "status": "approved",
    "document_type": "Degree",
    "submitted_at": "2024-01-15T10:30:00Z",
    "reviewed_at": "2024-01-16T14:20:00Z",
    "admin_notes": null
}

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden
```

### Admin Endpoints

#### 4.6 List Pending Documents
```
GET /api/admin/documents/pending

Response (200):
{
    "documents": [
        {
            "id": 2,
            "tutor_id": 5,
            "tutor_name": "John Doe",
            "document_type": "SSCE",
            "filename": "ssce_2024.pdf",
            "status": "pending",
            "submitted_at": "2024-01-16T09:00:00Z",
            "file_size": "2.5MB"
        }
    ],
    "total": 15,
    "pending": 3,
    "approved": 8,
    "rejected": 4
}

Errors:
- 401: Unauthorized
- 403: Forbidden (not admin)
```

#### 4.7 Get Document Details (Admin)
```
GET /api/admin/documents/{id}/view

Response (200):
{
    "id": 2,
    "tutor_id": 5,
    "tutor_name": "John Doe",
    "tutor_email": "john@example.com",
    "document_type": "SSCE",
    "filename": "ssce_2024.pdf",
    "status": "pending",
    "submitted_at": "2024-01-16T09:00:00Z",
    "file_size": "2.5MB",
    "mime_type": "application/pdf"
}

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden
```

#### 4.8 Download Document (Admin)
```
GET /api/admin/documents/{id}/download

Response (200):
[Binary file content with appropriate Content-Type header]

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden (not admin)
```

#### 4.9 Approve Document
```
POST /api/admin/documents/{id}/approve

Response (200):
{
    "id": 2,
    "status": "approved",
    "reviewed_at": "2024-01-17T11:00:00Z",
    "message": "Document approved successfully",
    "tutor": {
        "id": 5,
        "is_verified": true  // If now has 2+ approved docs
    }
}

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden (not admin)
- 409: Document already reviewed
```

#### 4.10 Reject Document
```
POST /api/admin/documents/{id}/reject
Content-Type: application/json

Request Body:
{
    "admin_notes": "Please provide clearer document"
}

Response (200):
{
    "id": 2,
    "status": "rejected",
    "reviewed_at": "2024-01-17T11:05:00Z",
    "admin_notes": "Please provide clearer document",
    "message": "Document rejected successfully",
    "tutor": {
        "id": 5,
        "is_verified": false
    }
}

Errors:
- 404: Document not found
- 401: Unauthorized
- 403: Forbidden (not admin)
- 409: Document already reviewed
```

#### 4.11 Filter Documents (Admin)
```
GET /api/admin/documents?status=pending&type=Degree&page=1

Query Parameters:
- status: pending, approved, rejected, all (default: all)
- type: SSCE, NCE, Degree, Other, all (default: all)
- tutor_id: Filter by specific tutor (optional)
- sort: submitted_at, tutor_name (default: submitted_at)
- order: asc, desc (default: desc)
- page: Pagination (default: 1)
- per_page: Items per page (default: 20)

Response (200):
{
    "documents": [...],
    "pagination": {
        "current_page": 1,
        "total": 15,
        "per_page": 20,
        "last_page": 1
    }
}

Errors:
- 401: Unauthorized
- 403: Forbidden
```

---

## 5. Service Layer Design
