# Debug Core Subjects Not Saving

## Steps to Debug

### Step 1: Check Browser Console
1. Open TutorSettings form
2. Add a core subject (e.g., "Mathematics")
3. Click "Save Changes"
4. Open Browser Console (F12)
5. Look for logs starting with `[TutorSettings]`

**Expected logs:**
```
[TutorSettings] Saving core subjects: ['Mathematics']
[TutorSettings] Core subjects API response: {success: true, ...}
[TutorSettings] Core subjects saved successfully
```

**If you see an error**, note it down for the next step.

---

### Step 2: Check Network Tab
1. In DevTools, go to Network tab
2. In TutorSettings, add subject and click Save
3. Look for the PUT request to `/api/tutor/subjects`
4. Click on it and check:
   - **Headers Tab**: Verify Authorization header is present
   - **Request Payload**: Should show:
     ```json
     {
       "subjects": ["Mathematics"]
     }
     ```
   - **Response**: Should show:
     ```json
     {
       "success": true,
       "message": "Core subjects updated successfully",
       "data": ["Mathematics"]
     }
     ```

**If response shows error**, note the exact error message.

---

### Step 3: Check Backend Logs
If running Laravel locally, check the log file:

```bash
# Linux/Mac
tail -f storage/logs/laravel.log

# Windows PowerShell
Get-Content storage/logs/laravel.log -Tail 20 -Wait
```

**Look for logs like:**
```
[TutorController] updateCoreSubjects called
[TutorController] Tutor found
[TutorController] Encoding subjects to JSON
[TutorController] Core subjects updated successfully
```

**If there's an error:**
```
[TutorController] Exception in updateCoreSubjects
```

The log will show the exact error message and stack trace.

---

### Step 4: Check Database Directly
If you have database access:

```sql
-- Check if core_subjects column exists and data is there
SELECT id, name, email, core_subjects FROM users WHERE id = YOUR_USER_ID;

-- Check the actual value and type
SELECT core_subjects, TYPEOF(core_subjects) FROM users WHERE id = YOUR_USER_ID;

-- MySQL - check column info
SHOW COLUMNS FROM users WHERE Field = 'core_subjects';
```

**Expected output:**
```
core_subjects: ["Mathematics", "Physics"]  (as JSON)
```

**If you see:**
```
core_subjects: NULL or empty
```
Then the save didn't work.

---

## Possible Issues and Solutions

### Issue 1: Subjects Array is Empty
**Symptom**: Console logs: `[TutorSettings] No core subjects to save (empty array)`

**Cause**: `form.coreSubjects` is empty when save is called

**Solution**: 
- Make sure you're adding subjects in the form
- Check that "Add" button works and subjects appear as chips
- Verify form data is properly bound

### Issue 2: API Returns 401 Unauthorized
**Symptom**: Network tab shows 401 response

**Cause**: Authentication token is missing or expired

**Solution**:
- Make sure you're logged in
- Refresh the page
- Log out and log back in

### Issue 3: API Returns 422 Validation Error
**Symptom**: Network tab shows response:
```json
{
  "message": "The subjects field is required."
}
```

**Cause**: The request payload doesn't have `subjects` key

**Solution**:
- Check browser console - look for any JS errors
- The service method should wrap the array in `{ subjects: [...] }`
- Verify `tutorprofileservice.js` line has: `api.put('/tutor/subjects', { subjects })`

### Issue 4: Core Subjects Column is TEXT not JSON
**Symptom**: 
- API returns success
- Subjects appear to save
- But when you reload, subjects are stored as malformed JSON

**Cause**: Column type is VARCHAR or TEXT, not JSON

**Solution**:
- Run migration: `php artisan migrate`
- This creates/converts column to JSON type
- Try saving again

### Issue 5: Data Saves but Doesn't Load on Refresh
**Symptom**:
- Save appears successful
- Page refreshes
- Subjects are gone

**Cause**: The `loadTutorProfile()` method isn't properly parsing the JSON from database

**Solution**:
- Check browser console - look for any errors in loadTutorProfile
- Verify that response from `/api/tutor/dashboard` includes `core_subjects` field
- Check the response is properly parsed from JSON

---

## Quick Test Using cURL (if available)

```bash
# Get your auth token (check localStorage in DevTools under 'auth_token')
export TOKEN="your_token_here"

# Test adding subjects
curl -X PUT http://localhost:8000/api/tutor/subjects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"subjects": ["Math", "Physics"]}'

# Expected response
# {"success":true,"message":"Core subjects updated successfully","data":["Math","Physics"]}

# Then test loading
curl -X GET http://localhost:8000/api/tutor/dashboard \
  -H "Authorization: Bearer $TOKEN"

# Check if core_subjects appears in response
```

---

## Checklist for Debugging

- [ ] Browser console shows `[TutorSettings]` logs
- [ ] Network tab shows `/api/tutor/subjects` request with success response
- [ ] Backend logs show successful update (check storage/logs/laravel.log)
- [ ] Database query shows data is actually stored
- [ ] `/api/tutor/dashboard` GET request returns the saved data
- [ ] After page refresh, subjects still appear

If all these pass, subjects should be saving correctly.

---

## If Still Not Working

1. Open browser console (F12)
2. Add a subject and click Save
3. Copy all console logs
4. Check Network tab for the PUT request
5. Copy the response
6. Check backend logs (storage/logs/laravel.log)
7. Share these 3 pieces of information:
   - Console logs
   - Network response
   - Backend logs

This will help identify the exact issue.

