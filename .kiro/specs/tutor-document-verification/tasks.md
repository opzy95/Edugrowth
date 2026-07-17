# Implementation Plan: Tutor Document Verification System

## Overview

This implementation plan breaks down the Tutor Document Verification feature into 15 interconnected tasks that follow a dependency DAG from database schema → models → controllers → services → routes → frontend components → testing.

The system enables tutors to submit educational credentials (SSCE, NCE, Degree, Other) for admin approval, with a minimum 2-document requirement for verification status. Documents are stored as binary data in the database.

## Tasks

- [x] 1. Create tutor_documents table migration with LONGBLOB binary storage, enum columns (document_type, status), and three indexes
- [ ] 2. Create TutorDocument Eloquent model with relationships, status scopes, and helper methods
- [ ] 3. Add document relationships and verification methods to User model
- [ ] 4. Implement TutorDocumentController with upload, list, delete, download, and getStatus endpoints
- [ ] 5. Implement AdminDocumentController with listPending, getDocument, download, approve, reject, and filter endpoints
- [ ] 6. Add tutor and admin document API routes with authentication and role-based middleware
- [ ] 7. Create DocumentValidator service for file validation (format, size, MIME type, headers)
- [ ] 8. Create DocumentService for file operations (store, retrieve, delete, getVerificationStatus)
- [ ] 9. Create CheckDocumentVerification middleware to enforce 2+ approved document requirement
- [ ] 10. Create frontend documentservice.js with tutor upload/list/delete/download functions and admin filter/approve/reject functions
- [ ] 11. Update TutorSettings.vue with Documents tab UI, file upload, and document management
- [ ] 12. Create AdminDocumentVerification.vue component with document list, filters, preview, and approval workflow
- [ ] 13. Add verification badge to TutorProfile.vue showing verified/unverified status
- [ ] 14. Integrate AdminDocumentVerification component into Admin.vue with tab navigation
- [ ] 15. End-to-end testing of upload, approval, verification status, and profile badge flows

## Task Dependency Graph

```
Database Layer:
  Task 1: Migration
    ↓
  Task 2: TutorDocument Model ← Task 7: DocumentValidator
    ↓
  Task 3: User Extensions ← Task 9: Middleware
    ↓
Backend Controllers:
  Task 4: TutorDocumentController ← Task 8: DocumentService
    ↓
  Task 5: AdminDocumentController
    ↓
  Task 6: API Routes
    ↓
Frontend Layer:
  Task 10: Frontend documentservice.js
    ↓
  Task 11: TutorSettings.vue ← Task 13: Profile Badge
    ↓
  Task 12: AdminDocumentVerification.vue
    ↓
  Task 14: Admin.vue Integration
    ↓
Testing:
  Task 15: E2E Testing
```

## Notes

- All 15 tasks are independent-executable once their dependencies are met
- Database and backend tasks can run first, then frontend tasks
- Task 7 (DocumentValidator) and Task 9 (Middleware) can run in parallel with their dependency tasks
- Testing (Task 15) requires all previous tasks to be complete
- The minimum 2-document requirement is enforced in the User model via isVerified() method
- Document type "Other" is always optional; SSCE, NCE, Degree are optional but other types can be required by future policy
