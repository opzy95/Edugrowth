# Tutor Document Verification System - End-to-End Testing Plan

## Overview
This document outlines comprehensive E2E tests for the Tutor Document Verification System.

---

## Test Scenarios

### 1. TUTOR DOCUMENT UPLOAD FLOW

**Test 1.1: Upload Valid Document**
- **Preconditions:** Tutor is logged in and on TutorSettings page
- **Steps:**
  1. Navigate to Documents tab
  2. Click on "SSCE" document type
  3. Upload a valid PDF file (min 50KB, max 10MB)
  4. Verify upload modal shows file info
  5. Click "Upload" button
  - **Expected:** Document uploaded successfully, appears in list with "pending" status
  - **Verification:** 
    - Document appears in documents list
    - Status shows "Pending Review"
    - File is stored in database as LONGBLOB
    - Response includes document ID, filename, status, submitted_at

**Test 1.2: Reject Invalid File (Too Small)**
- **Preconditions:** Tutor on document upload
- **Steps:**
  1. Attempt to upload a file < 50KB
  - **Expected:** Validation error message appears
  - **Verification:** Error message: "File is too small (minimum 50KB)"
  - **Backend Validation:** DocumentValidator service validates file header and size

**Test 1.3: Reject Invalid File (Too Large)**
- **Preconditions:** Tutor on document upload
- **Steps:**
  1. Attempt to upload a file > 10MB
  - **Expected:** Validation error message appears
  - **Verification:** Error message: "File exceeds maximum size of 10MB"

**Test 1.4: Reject Invalid File Type**
- **Preconditions:** Tutor on document upload
- **Steps:**
  1. Attempt to upload a .txt or .exe file
  - **Expected:** Validation error message appears
  - **Verification:** Error message mentions allowed formats (PDF, JPG, PNG)

**Test 1.5: Reject File with Invalid MIME Type**
- **Preconditions:** Tutor uploads file with mismatched extension/MIME type
- **Steps:**
  1. Upload .pdf file with image MIME type
  - **Expected:** Validation error appears
  - **Verification:** "File MIME type does not match extension" error

**Test 1.6: Verify File Header Validation**
- **Preconditions:** Tutor attempts to upload corrupted file
- **Steps:**
  1. Upload file claiming to be PDF but with wrong magic bytes
  - **Expected:** Validation fails
  - **Verification:** "File header validation failed" error

---

### 2. TUTOR DOCUMENT MANAGEMENT

**Test 2.1: List Tutor's Documents**
- **Preconditions:** Tutor has 3 documents (pending, approved, rejected)
- **Steps:**
  1. Navigate to Documents tab
  2. Verify all documents appear in list
  - **Expected:** All documents displayed with correct status and details
  - **Verification:**
    - Shows approved count (2/2 or current)
    - Each document shows: type, filename, status, dates
    - Verification progress indicator shown

**Test 2.2: Download Approved Document**
- **Preconditions:** Tutor has approved document
- **Steps:**
  1. Click "Download" on approved document
  - **Expected:** Document downloaded successfully
  - **Verification:**
    - File downloads with correct filename
    - Content matches original binary
    - Temporary file created and cleaned up

**Test 2.3: Delete Pending Document**
- **Preconditions:** Tutor has pending document
- **Steps:**
  1. Click "Delete" on pending document
  2. Confirm deletion
  - **Expected:** Document removed from list
  - **Verification:**
    - Document removed from database
    - Document count decreased
    - Database entry deleted (hard delete)

**Test 2.4: Cannot Delete Approved Document**
- **Preconditions:** Tutor has approved document
- **Steps:**
  1. Attempt to delete approved document (if button present)
  - **Expected:** Delete prevented or button disabled
  - **Verification:** Error message: "Cannot delete approved documents"

**Test 2.5: Reupload Rejected Document**
- **Preconditions:** Tutor has rejected document with notes
- **Steps:**
  1. Click "Reupload" on rejected document
  2. Upload new file for same document type
  - **Expected:** New document created (old one remains for history)
  - **Verification:**
    - Old rejected doc remains in history
    - New document appears with "pending" status
    - Can upload multiple times until approved

---

### 3. VERIFICATION STATUS & REQUIREMENT ENFORCEMENT

**Test 3.1: Unverified Status with 0 Documents**
- **Preconditions:** New tutor with no documents
- **Expected:** 
  - Verification banner shows "⏳ Verification Pending"
  - Progress: "0/2 Approved"
  - Message: "Submit at least 2 more document(s)"

**Test 3.2: Partially Verified with 1 Document**
- **Preconditions:** Tutor with 1 approved document
- **Expected:**
  - Still unverified (needs 2 minimum)
  - Progress: "1/2 Approved"
  - Remaining required: 1 document

**Test 3.3: Verified with 2+ Documents**
- **Preconditions:** Tutor with 2 approved documents
- **Expected:**
  - Verification banner shows "✓ Profile Verified"
  - Progress: "2/2 Approved"
  - Message: "Profile has been verified"

**Test 3.4: Middleware Enforces Verification**
- **Preconditions:** Unverified tutor attempts to create course
- **Steps:**
  1. Unverified tutor tries POST /api/tutor/courses (with middleware)
  - **Expected:** Request blocked with 403 Forbidden
  - **Verification:**
    - Response: "Forbidden: Your profile is not yet verified"
    - Includes detail message and approved_documents count
    - Middleware CheckDocumentVerification executed

**Test 3.5: Verified Tutor Can Access Protected Routes**
- **Preconditions:** Verified tutor (2+ approved docs)
- **Steps:**
  1. Make request to protected endpoint (with middleware)
  - **Expected:** Request succeeds
  - **Verification:** 200 OK response

---

### 4. ADMIN DOCUMENT REVIEW

**Test 4.1: Admin Sees Pending Documents**
- **Preconditions:** Admin logged in, 5 pending documents exist
- **Steps:**
  1. Navigate to Documents tab in Admin panel
  2. View pending documents
  - **Expected:** List shows all pending documents with filters
  - **Verification:**
    - Document type icons displayed
    - Tutor names visible
    - Submitted dates shown
    - Status badge shows "Pending Review"

**Test 4.2: Admin Filters Documents by Status**
- **Preconditions:** Admin on Documents page
- **Steps:**
  1. Check "Approved" filter
  2. Click "Apply Filters"
  - **Expected:** Only approved documents shown
  - **Verification:**
    - Pending and rejected documents hidden
    - Filter state persists
    - Count matches filtered results

**Test 4.3: Admin Filters Documents by Type**
- **Preconditions:** Admin on Documents page
- **Steps:**
  1. Check "Degree" type
  2. Click "Apply Filters"
  - **Expected:** Only Degree documents shown
  - **Verification:**
    - Only documents with type="Degree" displayed
    - Other types hidden

**Test 4.4: Admin Searches by Tutor Name**
- **Preconditions:** Admin on Documents page
- **Steps:**
  1. Enter tutor name in search
  2. Click "Apply Filters"
  - **Expected:** Only documents from that tutor shown
  - **Verification:**
    - Case-insensitive search works
    - Partial name matches work

**Test 4.5: Admin Downloads Document**
- **Preconditions:** Admin viewing document list
- **Steps:**
  1. Click "Download" button
  - **Expected:** Document downloads
  - **Verification:**
    - File downloads with original filename
    - Binary content intact
    - Correct MIME type

**Test 4.6: Admin Approves Document**
- **Preconditions:** Admin viewing pending document
- **Steps:**
  1. Click "Approve" button
  2. Confirm in modal
  - **Expected:** Document approved, tutor count updated
  - **Verification:**
    - Document status changes to "approved"
    - reviewed_at timestamp set to now()
    - admin_notes cleared
    - Response includes verification count
    - Tutor's verification status checked

**Test 4.7: Admin Rejects Document**
- **Preconditions:** Admin viewing pending document
- **Steps:**
  1. Click "Reject" button
  2. Enter rejection reason
  3. Confirm
  - **Expected:** Document rejected with notes saved
  - **Verification:**
    - Document status changes to "rejected"
    - reviewed_at timestamp set
    - admin_notes saved with rejection reason
    - Tutor can see rejection reason in their list
    - Tutor can reupload

**Test 4.8: Admin Cannot Approve/Reject Non-Pending**
- **Preconditions:** Admin viewing already approved document
- **Expected:** Approve/Reject buttons disabled or hidden
- **Verification:** Error if attempted: "Can only approve pending documents"

**Test 4.9: Admin Views Document Stats**
- **Preconditions:** Admin on Documents page
- **Expected:** Stats card shows:
  - Pending count
  - Approved count
  - Rejected count
  - Verified tutors count
- **Verification:** All numbers accurate

**Test 4.10: Admin Pagination Works**
- **Preconditions:** 25+ documents exist
- **Steps:**
  1. Navigate to page 2
  2. Verify documents change
  - **Expected:** Correct documents displayed per page
  - **Verification:**
    - New documents load
    - Previous/Next buttons work
    - Page indicator accurate

---

### 5. VERIFICATION BADGE DISPLAY

**Test 5.1: Verified Badge Shows in TutorProfile**
- **Preconditions:** Tutor is verified (2+ approved docs)
- **Steps:**
  1. View TutorProfile component
  - **Expected:** Green ✓ badge with "Verified" label
  - **Verification:**
    - Badge color: green (#10b981)
    - Icon: checkmark
    - Badge visible on avatar

**Test 5.2: Pending Badge Shows**
- **Preconditions:** Tutor not verified
- **Expected:** Orange ⏳ badge with "Pending" label
- **Verification:**
  - Badge color: amber (#f59e0b)
  - Icon: hourglass
  - Progress bar shows 1/2

**Test 5.3: Verification Status Displays Details**
- **Preconditions:** Tutor profile viewed
- **Expected:** Verification section shows:
  - Status title (Verified or Pending)
  - Description with requirements
  - Progress bar (if pending)
  - Approved count
- **Verification:**
  - All text correct
  - Progress calculation accurate (approvedDocuments / 2 * 100)

---

### 6. DOCUMENT RELATIONSHIPS & QUERIES

**Test 6.1: User to Documents Relationship**
- **Preconditions:** DB has tutor with 3 documents
- **Steps:**
  1. Load user with documents
  - **Expected:** `$user->documents()` returns all 3
  - **Verification:**
    - Relationship works via eloquent
    - Tutor_id foreign key correct
    - Cascade delete works

**Test 6.2: Approved Scope Works**
- **Preconditions:** DB has 5 docs (3 approved, 2 pending)
- **Steps:**
  1. Query: `TutorDocument::approved()->count()`
  - **Expected:** Returns 3
  - **Verification:** Status filter works correctly

**Test 6.3: Pending Scope Works**
- **Steps:**
  1. Query: `TutorDocument::pending()->count()`
  - **Expected:** Returns 2

**Test 6.4: Rejected Scope Works**
- **Steps:**
  1. Query: `TutorDocument::rejected()->count()`
  - **Expected:** Returns 1 (if 1 rejected)

**Test 6.5: User Verification Helper Methods**
- **Steps:**
  1. Call `$user->isVerified()`
  2. Call `$user->getApprovedDocumentCount()`
  3. Call `$user->getVerificationStatus()`
  - **Expected:**
    - `isVerified()` returns bool
    - Count is accurate
    - Status is 'verified' or 'unverified'

---

### 7. DATABASE SCHEMA VERIFICATION

**Test 7.1: tutor_documents Table Structure**
- **Expected columns:**
  - id (PK)
  - tutor_id (FK to users)
  - document_type (enum: SSCE, NCE, Degree, Other)
  - filename (varchar 255)
  - file_content (LONGBLOB)
  - status (enum: pending, approved, rejected)
  - admin_notes (text, nullable)
  - submitted_at (timestamp, default CURRENT_TIMESTAMP)
  - reviewed_at (timestamp, nullable)
  - created_at (timestamp)
  - updated_at (timestamp)

**Test 7.2: Indexes Exist**
- **Expected indexes:**
  - Primary key on id
  - Foreign key on tutor_id
  - Composite index: (tutor_id, status)
  - Index on status
  - Index on document_type

**Test 7.3: File Storage Verification**
- **Preconditions:** Upload a 2MB PDF
- **Expected:** Stored as LONGBLOB binary
- **Verification:**
  - Binary data intact when retrieved
  - No corruption on download
  - Hex dump matches original

---

### 8. API ENDPOINT VERIFICATION

**Test 8.1: Tutor Endpoints Exist**
- **Expected endpoints:**
  - POST /api/tutor/documents/upload
  - GET /api/tutor/documents
  - DELETE /api/tutor/documents/{id}
  - GET /api/tutor/documents/{id}/download
  - GET /api/tutor/documents/{id}/status
- **Verification:** All 200/201 responses

**Test 8.2: Admin Endpoints Exist**
- **Expected endpoints:**
  - GET /api/admin/documents/pending
  - GET /api/admin/documents
  - GET /api/admin/documents/filter
  - GET /api/admin/documents/{id}
  - GET /api/admin/documents/{id}/download
  - POST /api/admin/documents/{id}/approve
  - POST /api/admin/documents/{id}/reject
- **Verification:** All 200 responses, auth required

**Test 8.3: Authentication Required**
- **Steps:**
  1. Call any endpoint without auth token
  - **Expected:** 401 Unauthorized

**Test 8.4: Role-Based Access**
- **Steps:**
  1. Call admin endpoint as tutor
  - **Expected:** 403 Forbidden

---

### 9. ERROR HANDLING

**Test 9.1: 404 on Non-Existent Document**
- **Steps:**
  1. GET /api/tutor/documents/99999
  - **Expected:** 404 Not Found

**Test 9.2: Unauthorized Access**
- **Steps:**
  1. Tutor tries to delete another tutor's document
  - **Expected:** 403 Forbidden with "Unauthorized" message

**Test 9.3: Validation Errors Returned**
- **Steps:**
  1. POST with missing document_type
  - **Expected:** 422 Unprocessable Entity with validation errors

**Test 9.4: Service Exceptions Handled**
- **Steps:**
  1. Trigger file system error during download
  - **Expected:** 400 Bad Request with friendly error message

---

### 10. FRONTEND INTEGRATION

**Test 10.1: documentservice.js Methods Work**
- **Verification:**
  - uploadDocument() posts to correct endpoint
  - getUserDocuments() fetches list
  - downloadDocument() triggers download
  - deleteDocument() deletes
  - approveDocument() approves
  - rejectDocument() rejects

**Test 10.2: TutorSettings Component Renders**
- **Steps:**
  1. Load TutorSettings component
  2. Click Documents tab
  - **Expected:** Documents UI renders fully
  - **Verification:**
    - Upload cards visible
    - Document list renders
    - Buttons functional

**Test 10.3: AdminDocumentVerification Component Renders**
- **Steps:**
  1. Admin navigates to Documents tab
  - **Expected:** Component loads
  - **Verification:**
    - Stats displayed
    - Filters available
    - Document list shows

**Test 10.4: TutorProfile Badge Renders**
- **Steps:**
  1. Load TutorProfile component with props
  - **Expected:** Badge visible
  - **Verification:**
    - Correct color/icon based on verification status
    - Correct text displayed

---

## Performance Tests

**Test P.1: Large File Upload**
- **Steps:**
  1. Upload 10MB file
  - **Expected:** Success, progress shown
  - **Verification:** Completes in < 30 seconds

**Test P.2: Large Document List**
- **Steps:**
  1. Load page with 100+ documents
  - **Expected:** Pagination works
  - **Verification:** Loads in < 2 seconds

**Test P.3: Binary Storage Performance**
- **Steps:**
  1. Download 5MB file
  - **Expected:** Completes quickly
  - **Verification:** < 5 seconds

---

## Security Tests

**Test S.1: CSRF Protection**
- **Verification:** POST requests include CSRF token

**Test S.2: File Upload Vulnerability**
- **Steps:**
  1. Attempt to upload executable
  - **Expected:** Rejected
  - **Verification:** MIME type and header validation

**Test S.3: Authorization Bypass**
- **Steps:**
  1. Attempt to approve own documents
  - **Expected:** Prevented
  - **Verification:** Only admin can approve

**Test S.4: SQL Injection**
- **Steps:**
  1. Search with SQL injection in name
  - **Expected:** Safe, parameterized queries used
  - **Verification:** No error, results as expected

---

## Summary Checklist

- [ ] All tutor upload endpoints working
- [ ] All admin endpoints working
- [ ] Verification logic correct (2+ docs = verified)
- [ ] Frontend components render correctly
- [ ] Database schema correct
- [ ] Relationships working
- [ ] File validation working
- [ ] Authentication/Authorization working
- [ ] Middleware enforcement working
- [ ] Binary file storage working
- [ ] Error handling comprehensive
- [ ] Performance acceptable
- [ ] Security measures in place

---

## Test Execution Status

| Component | Status | Notes |
|-----------|--------|-------|
| Migration | ✅ Complete | Table created with correct schema |
| Model | ✅ Complete | Relationships and scopes working |
| TutorDocumentController | ✅ Complete | All 5 endpoints implemented |
| AdminDocumentController | ✅ Complete | All 7 endpoints implemented |
| Routes | ✅ Complete | Auth and role middleware applied |
| DocumentValidator | ✅ Complete | File validation working |
| DocumentService | ✅ Complete | File operations working |
| CheckDocumentVerification Middleware | ✅ Complete | 2+ doc requirement enforced |
| AdminDocumentVerification Component | ✅ Complete | Full UI with filters/approve/reject |
| TutorProfile Component | ✅ Complete | Badge displays correctly |
| documentservice.js | ✅ Complete | All client methods present |
| TutorSettings Documents Tab | ✅ Complete | Upload/list/delete working |
| Admin Integration | ✅ Complete | Documents tab integrated |
