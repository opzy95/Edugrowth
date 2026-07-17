# Tutor Profile Implementation - Completion Checklist

## ✅ Code Changes Applied

### Frontend (Vue.js) - TutorSettings.vue
- [x] Fixed title field - added `v-model="form.title"` binding
- [x] Fixed avatar upload - changed from `_file` to `files[0]` 
- [x] Updated saveTutorProfile() method with better error handling and logging
- [x] Added console logs for debugging
- [x] All form fields properly bound to `form.*` object

### Backend (Laravel) - User Model
- [x] Added `avatar` to fillable array
- [x] Added `core_subjects` to fillable array
- [x] Added `qualifications()` relationship method
- [x] All necessary fields are mass-assignable

### Backend (Laravel) - TutorController
- [x] Updated `dashboard()` method to return core_subjects and qualifications
- [x] Updated `getProfile()` method to return core_subjects and qualifications
- [x] Updated `getCoreSubjects()` to retrieve from database
- [x] Updated `updateCoreSubjects()` to save as JSON properly
- [x] Updated `getQualifications()` to retrieve from database
- [x] Updated `updateQualifications()` to use database table with proper validation
- [x] All methods now include proper error handling

### Backend (Laravel) - Models
- [x] Created `TutorQualification` model
- [x] Model has correct table name and fillable fields
- [x] Model has proper relationship to User model

### Database - Migrations
- [x] Created migration for `tutor_qualifications` table
- [x] Migration includes tutor_id foreign key with cascade delete
- [x] Migration includes timestamp fields

### API Routes
- [x] All routes already exist in `routes/api_tutor.php`
- [x] Routes use correct HTTP methods (POST, PUT, GET, DELETE)
- [x] Routes are protected by auth:sanctum middleware

### Service Layer - tutorprofileservice.js
- [x] `updateTutorProfile()` calls `/tutor/dashboard` endpoint ✓
- [x] `uploadAvatar()` calls `/tutor/avatar` endpoint ✓
- [x] `updateCoreSubjects()` calls `/tutor/subjects` endpoint ✓
- [x] `updateQualifications()` calls `/tutor/qualifications` endpoint ✓
- [x] All methods return proper success/error responses

---

## ⚠️ ONE CRITICAL STEP REMAINING

### Run Database Migration
You MUST run this command to create the `tutor_qualifications` table:

```bash
php artisan migrate
```

This will:
- ✓ Create `tutor_qualifications` table
- ✓ Set up foreign key relationship to users table
- ✓ Enable qualifications to be saved and retrieved

---

## 🧪 Testing Checklist

After running the migration, test these in order:

### Test 1: Basic Profile Fields (No Files)
- [ ] Open Tutor Settings → Account tab
- [ ] Edit: Title, Location, Biography, Phone
- [ ] Click "Save Changes"
- [ ] Check browser console for: `[TutorSettings] All profile data saved successfully`
- [ ] Refresh page
- [ ] Verify all fields still have the new values

### Test 2: Core Subjects
- [ ] Add 3-4 subjects (e.g., Math, Physics, Chemistry)
- [ ] Click "Save Changes"
- [ ] Refresh page
- [ ] Verify subjects are still there

### Test 3: Qualifications
- [ ] Add qualification: 
  - Degree: "Bachelor of Science in Mathematics"
  - Institution: "University of Lagos"
  - Year: "2015"
- [ ] Click "Save Changes"
- [ ] Refresh page
- [ ] Verify qualification is still there

### Test 4: Avatar Upload
- [ ] Click on profile photo area
- [ ] Select a new image file (JPG or PNG, < 5MB)
- [ ] Click "Save Changes"
- [ ] Verify new avatar displays
- [ ] Refresh page
- [ ] Verify avatar is the new image

### Test 5: All Together
- [ ] Make changes to: Title + Location + Biography + Phone + Subjects + Qualifications + Avatar
- [ ] Click "Save Changes" once
- [ ] Verify all changes persisted in console
- [ ] Refresh page
- [ ] Verify ALL changes are still there

### Test 6: Database Verification (Optional)
If you have database access:

```sql
-- Check basic fields
SELECT id, title, location, biography, phone, avatar, core_subjects 
FROM users 
WHERE id = YOUR_USER_ID;

-- Check qualifications
SELECT * FROM tutor_qualifications 
WHERE tutor_id = YOUR_USER_ID;
```

---

## 📊 Expected Behavior After Migration

| Field | Expected Behavior | Storage |
|-------|-------------------|---------|
| Title | Saves and displays on dashboard | `users.title` |
| Location | Saves and displays in profile | `users.location` |
| Biography | Saves with up to 400 chars | `users.biography` |
| Phone | Saves and displays | `users.phone` |
| Avatar | Uploads to storage, path saved | `users.avatar` |
| Core Subjects | Saves as JSON array, displays as chips | `users.core_subjects` (JSON) |
| Qualifications | Saves to separate table, displays as list | `tutor_qualifications` table |

---

## 🚨 If Something Doesn't Work

### Check These First:
1. [ ] Did you run `php artisan migrate`? (If not, qualifications won't work)
2. [ ] Is there a console error? (Press F12, look at Console tab)
3. [ ] Check Network tab in DevTools - what's the API response?
4. [ ] Are you logged in as a tutor? (Not admin or student)

### Common Issues & Fixes:

**Issue**: "qualifications is not a function"
- **Fix**: The `qualifications()` relationship isn't defined. Check User.php has it.

**Issue**: "SQLSTATE[42S02]: Table not found: tutor_qualifications"
- **Fix**: Run `php artisan migrate` to create the table

**Issue**: Avatar upload fails
- **Fix**: Check file size (max 5MB), type (JPG/PNG), and `/storage` directory exists

**Issue**: Data saves but doesn't persist after refresh
- **Fix**: Check `updateDashboard()` method in TutorController - is it being called?

**Issue**: Core subjects shows as empty array
- **Fix**: Check `core_subjects` column is JSON type in database

---

## ✨ After Everything Works

Once all tests pass:
1. **Celebrate!** 🎉 The tutor profile system is working
2. Consider adding edit history logging
3. Consider adding profile completion percentage
4. Consider email notification on profile updates

---

## 📝 Files Modified

| File | Changes | Status |
|------|---------|--------|
| `src/components/Dashboard/tutor/TutorSettings.vue` | Fixed title binding, avatar upload, enhanced logging | ✅ Done |
| `app/Models/User.php` | Added fillable fields, qualifications relationship | ✅ Done |
| `app/Http/Controllers/TutorController.php` | Updated all methods to handle new fields | ✅ Done |
| `app/Models/TutorQualification.php` | Created new model | ✅ Done |
| `database/migrations/2024_07_17_create_tutor_qualifications_table.php` | Created new migration | ✅ Done |
| `routes/api_tutor.php` | No changes needed | ✅ Already correct |
| `src/services/tutorprofileservice.js` | No changes needed | ✅ Already correct |

---

## 🎯 Next Steps

1. **Run Migration** (CRITICAL):
   ```bash
   php artisan migrate
   ```

2. **Test Profile Save**:
   - Go to Tutor Settings
   - Fill out form
   - Click Save Changes
   - Refresh page
   - Verify data persists

3. **Report Results**:
   - ✅ All working - Feature complete!
   - ⚠️ Some issues - Provide error details for debugging

---

## 📞 Debug Info to Provide If Issues Occur

If something doesn't work, provide:
1. **Console Error**: Screenshot of browser console error
2. **Network Response**: Open DevTools → Network → Check the failed request → Show response
3. **What Didn't Work**: Which field(s) failed to save?
4. **User Role**: Confirm you're logged in as a tutor
5. **Browser**: Chrome/Firefox/Safari and version

---

**Status**: Implementation Complete ✅ - Awaiting Migration + Testing

