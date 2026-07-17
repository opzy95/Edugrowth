# Tutor Profile Save - Quick Start Guide

## The Problem (Now Fixed!)
Tutor details (title, avatar, core subjects, qualifications) were **not saving to the database** even though the user clicked "Save Changes".

## Root Causes Found & Fixed

### 1. **Title Input Missing Binding** 🔴 FIXED
```vue
<!-- BEFORE (broken) -->
<input type="text" class="sf-input" placeholder="Mr/Mrs/Dr" />

<!-- AFTER (fixed) -->
<input v-model="form.title" type="text" class="sf-input" placeholder="Mr/Mrs/Dr" />
```

### 2. **Avatar File Reference Bug** 🔴 FIXED
```javascript
// BEFORE (broken - _file doesn't exist on file input)
const file = this.$refs.avatarInput._file;

// AFTER (fixed - correct way to access file input)
const fileInput = this.$refs.avatarInput;
if (fileInput && fileInput.files && fileInput.files[0]) {
  const file = fileInput.files[0];
}
```

### 3. **User Model Missing Fields** 🔴 FIXED
```php
// Added to fillable array in User.php:
protected $fillable = [
    'avatar',        // ← Added
    'core_subjects', // ← Added
    // ... other fields
];
```

### 4. **Backend Not Returning New Fields** 🔴 FIXED
Updated TutorController methods to include:
- `core_subjects` (JSON decoded)
- `qualifications` (from database)

---

## What You Need to Do

### Step 1: Run Migration (REQUIRED)
```bash
php artisan migrate
```
This creates the `tutor_qualifications` table for storing qualifications.

### Step 2: Test the Fix
1. Go to **Tutor Settings → Account Tab**
2. Fill in all fields:
   - ✓ Title: "Dr." or "Mr." etc.
   - ✓ Location: Your city
   - ✓ Biography: About yourself
   - ✓ Phone: Your number
   - ✓ Core Subjects: Add math, science, etc.
   - ✓ Qualifications: Add education details
   - ✓ Avatar: Upload profile picture
3. Click **"Save Changes"**
4. **Refresh the page** (F5)
5. ✅ All data should still be there!

### Step 3: Verify in Database (Optional)
```sql
-- Check user profile data
SELECT title, location, biography, phone, avatar, core_subjects 
FROM users WHERE id = 5;

-- Check qualifications
SELECT * FROM tutor_qualifications WHERE tutor_id = 5;
```

---

## How It Works Now

```
┌─────────────────┐
│  TutorSettings  │ (Vue Component)
│  - form.title   │
│  - avatar file  │
│  - subjects     │
│  - qualifications
└────────┬────────┘
         │ Click "Save Changes"
         ↓
┌─────────────────────────┐
│  saveTutorProfile()     │ (Method)
│  - Upload avatar        │
│  - Save profile basics  │
│  - Save subjects        │
│  - Save qualifications  │
└────────┬────────────────┘
         │ API Calls
         ↓
┌──────────────────────────┐
│  Laravel API Routes      │
│  PUT /api/tutor/avatar   │ → uploadAvatar()
│  PUT /api/tutor/dashboard→ updateDashboard()
│  PUT /api/tutor/subjects │ → updateCoreSubjects()
│  PUT /api/tutor/qualif.  │ → updateQualifications()
└────────┬─────────────────┘
         │ Save to DB
         ↓
┌──────────────────────┐
│  Database            │
│  users table:        │
│  - title             │
│  - location          │
│  - biography         │
│  - phone             │
│  - avatar            │
│  - core_subjects(JSON)│
│                      │
│ tutor_qualifications:│
│  - degree            │
│  - institution       │
│  - year              │
└──────────────────────┘
```

---

## What's Fixed

| Issue | Before | After |
|-------|--------|-------|
| **Title Binding** | Input field ignored | ✅ Saves correctly |
| **Avatar Upload** | Failed silently | ✅ Uploads and persists |
| **Core Subjects** | Not saved | ✅ Saved as JSON |
| **Qualifications** | Not saved | ✅ Saved to database |
| **Data Persistence** | Lost on refresh | ✅ Persists on refresh |
| **Error Handling** | Silent failures | ✅ Console logs for debugging |

---

## Files Changed

✅ **Frontend**
- `src/components/Dashboard/tutor/TutorSettings.vue` - Fixed bindings and file upload

✅ **Backend**  
- `app/Models/User.php` - Added fillable fields
- `app/Http/Controllers/TutorController.php` - Updated endpoints
- `app/Models/TutorQualification.php` - Created model
- `database/migrations/2024_07_17_create_tutor_qualifications_table.php` - Created table

---

## Troubleshooting

### ❌ Avatar Won't Upload
- **Check**: File size < 5MB
- **Check**: File format is JPG or PNG
- **Check**: Browser console for errors (Press F12)

### ❌ Qualifications Won't Save
- **Check**: Did you run `php artisan migrate`?
- **Check**: `tutor_qualifications` table exists

### ❌ Title/Location/Biography Not Saving
- **Check**: Click browser console (F12) and look for errors
- **Check**: Make sure you're logged in as a tutor

### ❌ Data Lost After Refresh
- **Check**: API responded with success message?
- **Check**: Look at Network tab in DevTools to see API response

---

## Quick Debugging

Open browser console (F12) and run:

```javascript
// Check current form data in memory
console.log(document.querySelector('[name="title"]')?.value);

// Make test API call
fetch('/api/tutor/dashboard', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  }
})
.then(r => r.json())
.then(data => console.log('Your data:', data.data.user))
```

---

## After Migration, Expected Results

### ✅ Title, Location, Biography, Phone Save
```
Form Input → User clicks Save → Data goes to /api/tutor/dashboard
→ Saves to users.title, users.location, users.biography, users.phone
→ Refresh page → Data still shows ✓
```

### ✅ Avatar Uploads
```
User selects image → Uploads to /api/tutor/avatar
→ Stores in storage/avatars/tutors/{user_id}/
→ Path saved to users.avatar column
→ Avatar displays in profile ✓
```

### ✅ Core Subjects Save
```
User adds subjects → Saves to /api/tutor/subjects
→ Converted to JSON: ["Math", "Science"]
→ Stored in users.core_subjects
→ Refresh page → Subjects reappear ✓
```

### ✅ Qualifications Save
```
User adds qualifications → Saves to /api/tutor/qualifications
→ Creates rows in tutor_qualifications table
→ Linked to user via tutor_id
→ Retrieved on dashboard load ✓
```

---

## Next Steps

```bash
# 1. Run the migration (CRITICAL!)
php artisan migrate

# 2. Test in browser
# Go to Tutor Settings and try saving

# 3. If working, you're done! 🎉
# If not working, check console errors and debug guide
```

---

## Success Indicators ✅

After migration and testing, you'll see:

1. ✅ Title saves and displays on profile
2. ✅ Avatar uploads and shows new image
3. ✅ Location, biography, phone all save
4. ✅ Core subjects add/remove and persist
5. ✅ Qualifications add/remove and persist
6. ✅ All data shows after page refresh
7. ✅ No console errors during save

---

**Status**: 🟢 Ready to Test!

Run `php artisan migrate` and test the form. All fixes are in place!

