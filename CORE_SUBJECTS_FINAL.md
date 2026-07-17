# Core Subjects Implementation - Final Version

## Overview
Tutors now create their core teaching subjects directly in TutorSettings during the onboarding process (after registration). These courses are saved to the database and stored as IDs in the `core_subjects` JSON column in the users table.

## Flow

```
1. REGISTRATION
   ↓
2. TUTORSETTINGS (Onboarding)
   ├─ Create Core Subjects section
   ├─ Add subject form with: Title, Type, Description, Price
   ├─ Submit → POST /tutor/courses
   ├─ Course created in DB
   └─ Course ID stored in form.coreSubjectIds
   ↓
3. SAVE PROFILE
   └─ core_subject_ids: [1, 2, 3] sent to backend
      └─ Stored in users.core_subjects JSON column
   ↓
4. MY SUBJECTS PAGE
   ├─ View all courses (GET /tutor/my-courses)
   ├─ Modify courses (PUT /tutor/courses/{id})
   └─ Delete courses (DELETE /tutor/courses/{id})
   ↓
5. PROFILE PERSISTENCE
   └─ core_subject_ids automatically loaded on page refresh
```

## Implementation Details

### Frontend Components

#### TutorSettings.vue Changes
1. **New Section**: "Your Core Teaching Subjects"
2. **Display**: Shows all created core subjects with remove button
3. **Form**: Input fields for:
   - Subject Name (required)
   - Subject Type (Free/Paid)
   - Description
   - Price (if Paid)
4. **Methods**:
   - `addCoreSubject()` - Creates course via API, adds to list
   - `removeCoreSubject(idx)` - Removes from array (local deletion)
   - `getCourseNameById(courseId)` - Helper to display course names

#### Data Structure
```javascript
form: {
  coreSubjectIds: [1, 2, 3],  // Array of course IDs
  // ... other profile fields
}

newCourseData: {
  title: '',
  description: '',
  type: 'free',
  price: 0,
}
```

### Backend Requirements

#### 1. Create Course Endpoint
```
POST /tutor/courses
Headers: Authorization: Bearer {token}
Body: {
  "title": "Mathematics",
  "description": "Advanced Math",
  "type": "free" | "paid",
  "price": 0 | 49.99
}

Response: {
  "success": true,
  "data": {
    "id": 1,
    "user_id": 5,
    "title": "Mathematics",
    ...
  }
}
```

#### 2. Update Profile Endpoint
```
PUT /tutor/dashboard
Headers: Authorization: Bearer {token}
Body: {
  "title": "Dr.",
  "location": "Lagos",
  "biography": "...",
  "phone": "...",
  "core_subject_ids": [1, 2, 3]
}

Response: {
  "success": true,
  "data": {
    "user": {
      "id": 5,
      "core_subjects": "[1,2,3]",  // JSON string in DB
      ...
    }
  }
}
```

#### 3. Get Profile Endpoint
```
GET /tutor/dashboard
Headers: Authorization: Bearer {token}

Response: {
  "success": true,
  "data": {
    "user": {
      "id": 5,
      "core_subjects": "[1,2,3]",
      // OR
      "core_subject_ids": [1,2,3],  // Already parsed
      ...
    }
  }
}
```

#### 4. Database Schema

**Option A: JSON Column** (Recommended)
```php
Schema::table('users', function (Blueprint $table) {
    // Already exists or add if needed
    $table->json('core_subjects')->nullable();
});
```

Store as: `[1, 2, 3]` (JSON array of course IDs)

**Option B: Pivot Table**
```php
Schema::create('tutor_core_subjects', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->onDelete('cascade');
    $table->foreignId('course_id')->constrained()->onDelete('cascade');
    $table->timestamps();
    $table->unique(['user_id', 'course_id']);
});
```

### API Flows

#### Creating a Subject
1. User enters subject name, type, description, price
2. Click "+ Add Subject"
3. `addCoreSubject()` POST to `/tutor/courses`
4. Response includes course ID
5. Course ID added to `form.coreSubjectIds`
6. UI updates to show new course

#### Saving Profile
1. User clicks "Save Changes"
2. `saveTutorProfile()` sends all profile fields INCLUDING `core_subject_ids`
3. Backend receives array like `[1, 2, 3]`
4. Backend stores in `users.core_subjects` as JSON
5. Success toast appears

#### Loading Profile (On Refresh)
1. Component mounts → `loadTutorProfile()`
2. Backend returns user with `core_subjects: "[1,2,3]"` (or parsed)
3. Frontend parses JSON if needed
4. Sets `form.coreSubjectIds = [1, 2, 3]`
5. UI displays all core subjects with names

### Data Parsing

**Backend → Frontend** (parsing JSON from DB):
```javascript
// If backend returns JSON string
if (typeof user.core_subjects === 'string') {
  this.form.coreSubjectIds = JSON.parse(user.core_subjects);
} else if (Array.isArray(user.core_subjects)) {
  this.form.coreSubjectIds = user.core_subjects;
}

// Or use core_subject_ids if already parsed by backend
if (user.core_subject_ids && Array.isArray(user.core_subject_ids)) {
  this.form.coreSubjectIds = user.core_subject_ids;
}
```

**Frontend → Backend** (serializing to JSON):
```javascript
const profileData = {
  title: this.form.title,
  location: this.form.location,
  biography: this.form.biography,
  phone: this.form.phone,
  core_subject_ids: this.form.coreSubjectIds,  // [1, 2, 3]
  // Backend will JSON.stringify() this
};
```

## Testing Checklist

### Registration Flow
- [ ] User registers as tutor
- [ ] After registration, redirected to TutorSettings
- [ ] See "Your Core Teaching Subjects" section
- [ ] Form fields visible: Name, Type, Description, Price

### Create Subjects
- [ ] Enter subject name and click "+ Add Subject"
- [ ] Course appears in the list below
- [ ] Can create multiple subjects
- [ ] Price field only shows when type is "Paid"
- [ ] Remove button deletes subject from list

### Save & Persist
- [ ] Click "Save Changes"
- [ ] Success toast appears
- [ ] Refresh page
- [ ] Core subjects still show
- [ ] Can see them in "My Subjects" section

### My Subjects Integration
- [ ] Go to "My Subjects"
- [ ] See all created core subjects
- [ ] Can edit/modify courses
- [ ] Can delete courses
- [ ] Changes persist

## Files Modified

1. **src/components/Dashboard/tutor/TutorSettings.vue**
   - Added Core Subjects creation section
   - Added `addCoreSubject()` and `removeCoreSubject()` methods
   - Updated `saveTutorProfile()` to include `core_subject_ids`
   - Added `newCourseData` reactive object
   - Updated `loadTutorProfile()` to parse core subjects

2. **src/components/Dashboard/tutor/TutorSettings.css**
   - Added styles for `.st-add-course-section`
   - Added styles for `.st-add-course-form`
   - Added styles for `.st-add-course-btn`
   - Updated `.st-course-item` styling
   - Updated `.st-courses-list` styling

3. **src/services/tutorprofileservice.js**
   - Added `updateCoreSubjects()` function (optional, for future use)

## Environment Setup

### Prerequisites
- Backend must have `/tutor/courses` endpoints (create, list, update, delete)
- Database has `core_subjects` JSON column in users table
- User must be authenticated before accessing TutorSettings

### Configuration
No additional configuration needed. Just ensure:
1. `/tutor/courses` POST endpoint returns created course with `id`
2. `/tutor/dashboard` PUT endpoint accepts `core_subject_ids` array
3. `/tutor/dashboard` GET endpoint returns `core_subjects` or `core_subject_ids`

## Future Enhancements

1. **Bulk Operations**
   - Select multiple subjects to delete
   - Reorder core subjects (drag & drop)

2. **Better Display**
   - Show subject stats (students enrolled, lessons)
   - Show subject icons/avatars

3. **Validation**
   - Minimum 1 core subject required
   - Prevent duplicate subject names
   - Validate prices

4. **Integration with My Subjects**
   - Visual indicator for core subjects
   - Filter to show only core subjects
   - Quick edit from My Subjects page

5. **Analytics**
   - Track which core subjects are most popular
   - Show enrollment trends

## Troubleshooting

### Subjects Not Saving
1. Check browser console for errors
2. Verify `/tutor/courses` POST endpoint exists
3. Confirm backend is storing courses with user_id
4. Check `/tutor/dashboard` PUT accepts `core_subject_ids`

### Subjects Disappear After Refresh
1. Verify `/tutor/dashboard` GET returns `core_subjects` field
2. Check database column `core_subjects` is JSON type
3. Ensure frontend JSON parsing is working
4. Check localStorage/sessionStorage isn't interfering

### Course IDs Not Showing
1. Confirm `getCourseNameById()` is matching IDs correctly
2. Check if courses were actually created (verify in DB)
3. Ensure `availableCourses` is populated if needed
4. Check course data structure matches expectations

---
**Status**: ✅ Implementation Complete  
**Date**: July 15, 2026  
**Next Steps**: 
1. Add database migration for `core_subjects` JSON column if not exists
2. Test API endpoints
3. Test full flow from registration through My Subjects
