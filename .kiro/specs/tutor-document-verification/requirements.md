# Requirements Document: Tutor Document Verification System

## Introduction

The Tutor Document Verification System adds educational credential verification capabilities to the EduGrowth platform. Tutors submit educational documents (SSCE, NCE, Degree, Other) for administrative approval. The system enforces a minimum of 2 documents, provides verification status tracking, and enables admins to approve or reject submissions with resubmission workflow support. Document content is stored directly in the database as binary data. Verification status is displayed as a simple badge on tutor profiles.

## Glossary

- **Tutor**: A user with the tutor role who provides educational content and courses
- **Admin**: A user with administrative privileges who reviews and approves documents
- **Document**: An educational credential file submitted by a tutor (SSCE, NCE, Degree, Other)
- **Verification Status**: The state of a document (pending, approved, rejected)
- **Document Type**: The classification of submitted document (SSCE, NCE, Degree, Other)
- **Binary Storage**: File content stored directly in the database as binary data
- **Verification Badge**: A UI element on tutor profile indicating overall verification status (verified/unverified)

## Requirements

### Requirement 1: Document Submission

**User Story:** As a tutor, I want to submit educational documents to verify my qualifications, so that I can build credibility with students and be listed as verified.

#### Acceptance Criteria

1. THE Tutor_Settings_UI SHALL display a document submission form accessible to tutors
2. WHEN a tutor accesses the settings page, THE Document_Submission_Form SHALL allow selection of document type from [SSCE, NCE, Degree, Other]
3. WHEN a tutor selects a document type, THE Document_Submission_Form SHALL require file upload
4. WHEN a tutor uploads a file, THE Document_Service SHALL store the file content directly in the database as binary data with filename and document type
5. THE Document_Service SHALL accept common document formats (PDF, JPG, PNG, JPEG)
6. WHEN a document is successfully uploaded, THE System SHALL assign it an initial status of "pending"

### Requirement 2: Document Deletion

**User Story:** As a tutor, I want to delete unverified documents, so that I can remove documents I no longer need.

#### Acceptance Criteria

1. WHEN a tutor views their submitted documents, THE Tutor_Settings_UI SHALL display a list of uploaded documents with their current status
2. WHERE the document status is "unverified" or "rejected", THE Tutor_Settings_UI SHALL display a delete button for that document
3. WHEN a tutor clicks the delete button, THE Document_Service SHALL remove the document record and its binary content from the database
4. WHERE the document status is "approved", THE Tutor_Settings_UI SHALL NOT display a delete button
5. WHEN a document is deleted, THE System SHALL recalculate the tutor's overall verification status

### Requirement 3: Minimum Document Requirement

**User Story:** As an admin, I want tutors to submit at least 2 documents, so that I can ensure adequate credential verification.

#### Acceptance Criteria

1. THE System SHALL enforce a minimum requirement of exactly 2 approved documents for a tutor to be considered verified
2. WHEN a tutor has fewer than 2 approved documents, THE Tutor_Profile_UI SHALL display the verification badge as "unverified"
3. WHEN a tutor has 2 or more approved documents, THE Tutor_Profile_UI SHALL display the verification badge as "verified"
4. THE System SHALL maintain verification status in the User model

### Requirement 4: Admin Verification Workflow

**User Story:** As an admin, I want to review, approve, or reject submitted documents, so that I can ensure tutors meet qualification standards.

#### Acceptance Criteria

1. THE Admin_Panel SHALL display a document verification section with a list of all pending documents
2. WHEN an admin views the verification panel, THE Admin_Panel SHALL display document details including tutor name, document type, submission date, and binary file content
3. WHEN an admin reviews a document, THE Admin_Panel SHALL provide "Approve" and "Reject" action buttons
4. WHEN an admin clicks "Approve", THE Document_Service SHALL update the document status to "approved"
5. WHEN an admin clicks "Reject", THE Document_Service SHALL update the document status to "rejected"
6. WHEN a document is rejected, THE System SHALL enable the tutor to resubmit a new document of the same type
7. THE Admin_Panel SHALL filter documents by status (pending, approved, rejected)

### Requirement 5: Status Badges on Profile

**User Story:** As a student, I want to see a tutor's verification status, so that I can identify qualified tutors.

#### Acceptance Criteria

1. THE Tutor_Profile_UI SHALL display a verification badge next to the tutor's name
2. WHEN a tutor has fewer than 2 approved documents, THE Verification_Badge SHALL display as "unverified" with appropriate styling
3. WHEN a tutor has 2 or more approved documents, THE Verification_Badge SHALL display as "verified" with appropriate styling
4. THE Verification_Badge SHALL be simple and not show individual document details

### Requirement 6: Document Type Management

**User Story:** As a tutor, I want to submit different types of credentials, so that I can demonstrate various qualifications.

#### Acceptance Criteria

1. THE System SHALL support four document types: SSCE, NCE, Degree, Other
2. WHEN a tutor submits a document, THE Document_Submission_Form SHALL require selection of exactly one document type
3. WHEN a tutor has a rejected or pending document of a type, THE Tutor_Settings_UI SHALL allow submission of a replacement document of the same type
4. THE System SHALL store the document type with each submitted document

### Requirement 7: Data Persistence

**User Story:** As an admin, I want submitted documents to be securely stored, so that verification records are maintained.

#### Acceptance Criteria

1. WHEN a document is uploaded, THE Document_Service SHALL store the complete file binary content in the database
2. THE System SHALL not use external file storage or cloud services for document files
3. WHEN a document is retrieved, THE System SHALL return the binary content in its original format
4. THE System SHALL maintain document metadata (filename, type, status, submission date, tutor_id) alongside binary content

### Requirement 8: Tutor Settings Restructure

**User Story:** As a tutor, I want my settings to include document management, so that I can organize my profile in one place.

#### Acceptance Criteria

1. THE Tutor_Settings_UI SHALL be restructured to include a dedicated documents section
2. THE Documents_Section SHALL display uploaded documents with their types and current status
3. THE Documents_Section SHALL display a submission form for uploading new documents
4. THE Documents_Section SHALL show the current verification status (verified/unverified) prominently
5. THE Documents_Section SHALL indicate how many more documents are needed to reach verified status

### Requirement 9: Tutor Profile Display

**User Story:** As a student browsing tutors, I want to see verification status on the profile, so that I can identify qualified tutors.

#### Acceptance Criteria

1. THE Tutor_Profile_UI SHALL display the verification badge prominently
2. WHEN a tutor is verified, THE Tutor_Profile_UI SHALL show a "verified" indicator
3. WHEN a tutor is unverified, THE Tutor_Profile_UI SHALL show an "unverified" indicator
4. THE Verification_Badge SHALL NOT display individual document details to students

### Requirement 10: Admin Document Access

**User Story:** As an admin, I want to view submitted document content, so that I can make approval decisions.

#### Acceptance Criteria

1. WHEN an admin accesses the verification panel, THE Admin_Panel SHALL provide a way to view or download submitted documents
2. THE System SHALL retrieve the binary file content from the database
3. WHEN an admin views a document, THE System SHALL display it in its original format (PDF, image, etc.)
4. THE Admin_Panel SHALL display document metadata (tutor name, type, submission date)
