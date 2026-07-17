# Core Subjects Implementation - Courses Selection

## Summary
Tutors can now select and save their courses as "core subjects" in the Settings page. These selections are automatically saved to the database and will load in the TutorSubject component.

## How It Works

### 1. **Tutor Settings Page** (TutorSettings.vue)
- Added a new "Core Subjects" section in the Account tab
- Displays all available courses from the tutor's created courses
- Tutors can check/uncheck courses to mark them as "core subjects"
- Selected courses are saved to the database when they click "Save Changes"

**Process:**
1. On component mount, `loadAvailableCourses()` fetches from `/tutor/my-courses`
2. All courses are displayed as checkboxes
3. When tutor selects courses and clicks Save, the course IDs are included in the profile update
4. Selected course IDs are sent to backend via `core_subject_ids` field

### 2. **Data Flow**

```
TutorSettings.vue
├── form.coreSubjectIds: [] ← Selected course IDs
├── availableCourses: [] ← All tutor's courses
├── loadAvailableCourses() ← Fetch from /tutor/my-courses
├── isCourseSelected(courseId) ← Check if selected
├── toggleCourseSelection(courseId) ← Toggle selection
└── saveTutorProfile() ← Save with core_subject_ids
    └── api.put('/tutor/dashboard', { core_subject_ids })
```

### 3. **TutorSubject Component** (Auto-Loading)
When TutorSubject.vue loads, it fetches courses from `/tutor/my-courses`. The returned courses will include:
- `core_subject_ids` field if core subjects were saved
- The component can automatically highlight or prioritize core subjects in display

## Backend Requirements

Your backend must support:

### 1. **Update Profile Endpoint**
```
PUT /tutor/dashboard
{
  "title": "Dr.",
  "location": "Lagos",
  "biography": "...",
  "phone": "...",
  "core_subject_ids": [1, 2, 3]  ← NEW FIELD
}
```

### 2. **Return Profile with Core Subject IDs**
When `/tutor/dashboard` returns user data, include:
```json
{
  "user": {
    "id": 1,
    "title": "Dr.",
    "location": "Lagos",
    "biography": "...",
    "phone": "...",
    "core_subject_ids": [1, 2, 3]  ← NEW FIELD
  }
}
```

### 3. **Store Core Subject IDs**
Store `core_subject_ids` in the users table or a separate pivot table:
- Option A: Add `core_subject_ids` JSON column to users table
- Option B: Create `tutor_core_subjects` pivot table with (tutor_id, course_id)

## Files Modified

1. **src/components/Dashboard/tutor/TutorSettings.vue**
   - Added Core Subjects UI section
   - Added `loadAvailableCourses()` method
   - Added `isCourseSelected()` and `toggleCourseSelection()` methods
   - Updated `loadTutorProfile()` to load `core_subject_ids`
   - Updated `saveTutorProfile()` to include `core_subject_ids`
   - Added api import

2. **src/services/tutorprofileservice.js**
   - Added `updateCoreSubjects()` function for future use

3. **src/components/Dashboard/tutor/TutorSettings.css**
   - Added styling for `.st-courses-list`
   - Added styling for `.st-course-item`
   - Added styling for `.st-course-checkbox`
   - Added styling for `.st-course-info`
   - Added styling for `.st-course-badge`

## Usage Flow

### For Tutors:
1. Go to Settings → Account tab
2. Scroll to "Core Subjects" section
3. See list of all their courses
4. Check courses they want to mark as "core"
5. Click "Save Changes"
6. Core subjects are saved to database

### For Display:
When TutorSubject component loads, it automatically shows:
- All tutor's courses from `/tutor/my-courses`
- In future, can add visual indicator (star, badge, etc.) for core subjects

## Testing Checklist

- [ ] Create a course in "My Subjects"
- [ ] Go to Settings → Account tab
- [ ] Verify course appears in "Core Subjects" section
- [ ] Check one or more courses
- [ ] Click "Save Changes"
- [ ] Verify success toast appears
- [ ] Refresh page
- [ ] Verify selected courses remain checked
- [ ] Go to My Subjects → verify courses are there
- [ ] In future iterations, highlight core subjects in My Subjects display

## Future Enhancements

1. **Visual Indicators in My Subjects**
   - Add a star or badge to core subject cards
   - Show "Core" label on course cards

2. **Filtering**
   - Filter My Subjects to show only core subjects
   - Show "All Courses" vs "Core Subjects" toggle

3. **Sorting**
   - Sort core subjects first in My Subjects list
   - Drag to reorder core subjects

4. **API Endpoint (Optional)**
   - Create dedicated `/tutor/core-subjects` endpoint
   - Allow getting/setting core subjects separately from profile

## Database Migration (If Needed)

If storing as JSON column:
```php
Schema::table('users', function (Blueprint $table) {
    $table->json('core_subject_ids')->nullable()->after('biography');
});
```

Or if using pivot table:
```php
Schema::create('tutor_core_subjects', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->onDelete('cascade');
    $table->foreignId('course_id')->constrained()->onDelete('cascade');
    $table->timestamps();
    $table->unique(['user_id', 'course_id']);
});
```

---
**Status**: ✅ Frontend Implementation Complete
**Date**: July 15, 2026
**Next Step**: Update backend to support `core_subject_ids` in profile endpoint
