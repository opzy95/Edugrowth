# Fix Core Subjects Not Saving - Action Plan

## The Problem
Core subjects are not persisting to the database when you click "Save Changes".

## Why It's Happening

Most likely cause: **The `core_subjects` column in the database is not JSON type**, so when the backend tries to store `["Math", "Physics"]`, it's either:
1. Not accepting the value
2. Corrupting the value
3. Silently failing

## The Fix

### Step 1: Run New Migration (CRITICAL!)
This migration ensures the `core_subjects` column is properly set to JSON type in MySQL:

```bash
php artisan migrate
```

This will:
- ✅ Convert `core_subjects` column to JSON type (if using MySQL)
- ✅ Ensure data integrity
- ✅ Enable proper JSON storage

### Step 2: Clear Data (Optional but Recommended)
If there's corrupt data, clear it:

```sql
UPDATE users SET core_subjects = NULL;
```

### Step 3: Test Again
1. Go to Tutor Settings
2. Add a core subject: "Mathematics"
3. Add another: "Physics"
4. Click "Save Changes"
5. **Open Browser Console (F12)**
6. Look for logs like:
   ```
   [TutorSettings] Saving core subjects: ['Mathematics', 'Physics']
   [TutorSettings] Core subjects API response: {success: true, ...}
   [TutorSettings] Core subjects saved successfully
   ```
7. **Refresh page (F5)**
8. Subjects should still be there!

### Step 4: Verify in Database
```sql
SELECT id, name, core_subjects FROM users WHERE id = YOUR_USER_ID;
```

Should show:
```
id: 5
name: John Tutor
core_subjects: ["Mathematics", "Physics"]
```

---

## Enhancements Applied

I've also added better error logging:

### Enhanced Frontend Logging
- Added try-catch around core subjects save
- Now logs the exact API response
- Shows specific error messages if save fails
- Logs warning if no subjects to save

### Enhanced Backend Logging
- Backend now logs every step of the process
- Check `storage/logs/laravel.log` for details:
  ```
  [TutorController] updateCoreSubjects called
  [TutorController] Tutor found: user_id=5
  [TutorController] Encoding subjects to JSON: ["Math"]
  [TutorController] Core subjects updated successfully
  ```

---

## Quick Debugging Steps

If it **still doesn't work** after migration:

### 1. Check Browser Console
```javascript
// In browser console, manually test the API:
fetch('/api/tutor/subjects', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  },
  body: JSON.stringify({ subjects: ['Math', 'Science'] })
})
.then(r => r.json())
.then(data => console.log('Response:', data))
.catch(e => console.error('Error:', e));
```

### 2. Check Backend Logs
```bash
# See the last 20 lines of Laravel log
tail -f storage/logs/laravel.log

# Or in Windows PowerShell
Get-Content storage/logs/laravel.log -Tail 20
```

### 3. Check Database Column Type
```sql
-- MySQL
SHOW COLUMNS FROM users WHERE Field = 'core_subjects';

-- Check the response - Type should be: json or longtext
```

---

## What Was Fixed in Code

### 1. Enhanced Frontend Error Handling (TutorSettings.vue)
```javascript
// Now catches errors and logs them:
try {
  const subjectsResult = await tutorProfileService.updateCoreSubjects(...);
  console.log('[TutorSettings] Core subjects API response:', subjectsResult);
  if (!subjectsResult.success) {
    console.error('[TutorSettings] Failed to save:', subjectsResult.error);
  }
} catch (err) {
  console.error('[TutorSettings] Exception:', err);
}
```

### 2. Enhanced Backend Logging (TutorController.php)
```php
// Now logs every step:
\Log::info('[TutorController] updateCoreSubjects called', ['request' => ...]);
\Log::info('[TutorController] Encoding subjects to JSON', ['encoded' => ...]);
\Log::info('[TutorController] Core subjects updated successfully', [...]);
\Log::error('[TutorController] Exception', ['error' => ..., 'trace' => ...]);
```

### 3. Database Migration (2024_07_18_modify_core_subjects_to_json.php)
```php
// Converts column to JSON type for MySQL
\DB::statement('ALTER TABLE users MODIFY core_subjects JSON NULL');
```

---

## After It's Working

Once core subjects save correctly:
- ✅ Subjects appear as chips in the form
- ✅ Can add/remove subjects
- ✅ Persist after page refresh
- ✅ Show in backend API response
- ✅ Stored as valid JSON in database

---

## Expected Results

| Before | After |
|--------|-------|
| Subjects not saving | ✅ Subjects save correctly |
| No error messages | ✅ Detailed console logs |
| Silent failures | ✅ Specific error messages |
| Can't debug | ✅ Backend logs show exact issue |

---

## Commands to Run

```bash
# 1. Run migration to fix database column
php artisan migrate

# 2. Optional - clear corrupt data
php artisan tinker
# Then in tinker:
User::query()->update(['core_subjects' => null]);
exit;

# 3. Test in browser
# Go to Settings → Add subjects → Save Changes → Refresh
```

---

## Files Modified/Created

✅ `src/components/Dashboard/tutor/TutorSettings.vue` - Better error handling
✅ `app/Http/Controllers/TutorController.php` - Added logging
✅ `database/migrations/2024_07_18_modify_core_subjects_to_json.php` - NEW: Fix column type

---

## Success Criteria

After applying these fixes, you'll know it's working when:

1. ✅ Add subject in form
2. ✅ Click "Save Changes"
3. ✅ See console log: `[TutorSettings] Core subjects saved successfully`
4. ✅ Refresh page (F5)
5. ✅ Subjects still appear
6. ✅ Check database: `SELECT core_subjects FROM users` shows valid JSON

---

**Next Action**: Run `php artisan migrate` then test the form again!

