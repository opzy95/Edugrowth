# Tutor Profile Save - Testing Guide

## Quick Test Using Browser DevTools

### 1. Test Title Save
```javascript
// Open browser console in TutorSettings page and run:
const testData = {
  title: 'Dr.',
  location: 'Lagos, Nigeria',
  biography: 'Test biography',
  phone: '08012345678'
};

fetch('/api/tutor/dashboard', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  },
  body: JSON.stringify(testData)
})
.then(r => r.json())
.then(data => console.log('Response:', data))
.catch(e => console.error('Error:', e));
```

### 2. Test Avatar Upload
```javascript
const fileInput = document.querySelector('input[type="file"]');
const file = fileInput.files[0];

if (file) {
  const formData = new FormData();
  formData.append('avatar', file);
  
  fetch('/api/tutor/avatar', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
    },
    body: formData
  })
  .then(r => r.json())
  .then(data => console.log('Avatar Response:', data))
  .catch(e => console.error('Error:', e));
}
```

### 3. Test Core Subjects Save
```javascript
const subjects = ['Mathematics', 'Physics', 'Chemistry'];

fetch('/api/tutor/subjects', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  },
  body: JSON.stringify({ subjects })
})
.then(r => r.json())
.then(data => console.log('Subjects Response:', data))
.catch(e => console.error('Error:', e));
```

### 4. Test Qualifications Save
```javascript
const qualifications = [
  {
    degree: 'Bachelor of Science in Mathematics',
    institution: 'University of Lagos',
    year: '2015'
  },
  {
    degree: 'Master of Science in Physics',
    institution: 'University of Ibadan',
    year: '2018'
  }
];

fetch('/api/tutor/qualifications', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  },
  body: JSON.stringify({ qualifications })
})
.then(r => r.json())
.then(data => console.log('Qualifications Response:', data))
.catch(e => console.error('Error:', e));
```

### 5. Test Get Profile (Verify All Saved Data)
```javascript
fetch('/api/tutor/dashboard', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  }
})
.then(r => r.json())
.then(data => {
  console.log('Profile Data:', data.data);
  console.log('Title:', data.data.user?.title);
  console.log('Core Subjects:', data.data.user?.core_subjects);
  console.log('Qualifications:', data.data.user?.qualifications);
})
.catch(e => console.error('Error:', e));
```

## Manual Testing Steps

### Step 1: Fill Out Settings Form
1. Go to Tutor Settings → Account Tab
2. Fill in each field:
   - **Title**: Dr. (or Mr./Mrs.)
   - **Location**: City, Country
   - **Biography**: Tell students about yourself
   - **Phone**: Your phone number
   - **Core Subjects**: Add Math, Science, etc.
   - **Qualifications**: Add degree, institution, year

### Step 2: Change Avatar
1. Click on the profile photo area
2. Select a new image file
3. Make sure preview shows the new image

### Step 3: Click Save Changes
1. Click "Save Changes" button
2. Watch browser console for logs (press F12)
3. Should see: `[TutorSettings] All profile data saved successfully`

### Step 4: Verify Persistence
1. **Refresh the page** (F5)
2. Check that all data is still there:
   - ✓ Title displays correctly
   - ✓ Avatar is the new image you uploaded
   - ✓ Location, biography, phone are still there
   - ✓ Core subjects list is intact
   - ✓ Qualifications list is intact

### Step 5: Check Database
If you have database access, verify:
```sql
-- Check basic profile data
SELECT id, title, location, biography, phone, avatar, core_subjects 
FROM users 
WHERE id = 5;  -- Replace 5 with your user ID

-- Check qualifications
SELECT * FROM tutor_qualifications 
WHERE tutor_id = 5;  -- Replace 5 with your user ID
```

## Expected Success Responses

### Dashboard Update Response
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": 5,
    "name": "Dr. Sarah Jenkins",
    "title": "Dr.",
    "location": "Lagos, Nigeria",
    "biography": "I am a good teacher...",
    "phone": "08012345678"
  }
}
```

### Avatar Upload Response
```json
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "avatar_url": "http://localhost:8000/storage/avatars/tutors/5/avatar_123.jpg",
  "data": {
    "avatar_path": "avatars/tutors/5/avatar_123.jpg",
    "avatar_url": "http://localhost:8000/storage/avatars/tutors/5/avatar_123.jpg"
  }
}
```

### Core Subjects Update Response
```json
{
  "success": true,
  "message": "Core subjects updated successfully",
  "data": [
    "Mathematics",
    "Physics",
    "Chemistry"
  ]
}
```

### Qualifications Update Response
```json
{
  "success": true,
  "message": "Qualifications updated successfully",
  "data": [
    {
      "degree": "Bachelor of Science in Mathematics",
      "institution": "University of Lagos",
      "year": "2015"
    },
    {
      "degree": "Master of Science in Physics",
      "institution": "University of Ibadan",
      "year": "2018"
    }
  ]
}
```

### Get Profile Response
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 5,
      "name": "Dr. Sarah Jenkins",
      "title": "Dr.",
      "location": "Lagos, Nigeria",
      "biography": "I am a good teacher...",
      "phone": "08012345678",
      "avatar": "avatars/tutors/5/avatar_123.jpg",
      "avatar_url": "http://localhost:8000/storage/avatars/tutors/5/avatar_123.jpg",
      "core_subjects": ["Mathematics", "Physics"],
      "qualifications": [
        {
          "id": 1,
          "degree": "Bachelor of Science",
          "institution": "University of Lagos",
          "year": "2015"
        }
      ]
    }
  }
}
```

## Troubleshooting

### If Title Doesn't Save
**Check**: Is the input bound to `form.title`?
```vue
<!-- Should look like this: -->
<input v-model="form.title" type="text" />

<!-- Not like this: -->
<input type="text" />
```

### If Avatar Upload Fails
**Check Console for**:
- "Failed to upload avatar" - Check file size (max 2MB)
- "Invalid file" - Check file type (JPG, PNG only)
- Network error - Check API endpoint is `/api/tutor/avatar`

### If Core Subjects Don't Save
**Check**: Are subjects being passed as array?
```javascript
// Correct:
{ subjects: ["Math", "Science"] }

// Incorrect:
{ coreSubjects: "Math, Science" }
```

### If Qualifications Don't Save
**Check**: 
1. Is `tutor_qualifications` table created? Run: `php artisan migrate`
2. Are qualifications in correct format?
```javascript
// Correct format:
{
  qualifications: [
    {
      degree: "Bachelor of Science",
      institution: "University of Lagos",
      year: "2015"
    }
  ]
}
```

## Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Not authenticated | Make sure you're logged in as a tutor |
| 403 Forbidden | Not a tutor | Check your user role is 'tutor' |
| 422 Validation Error | Invalid data format | Check the JSON format matches expected schema |
| File upload fails | File too large | Reduce file size to under 2MB |
| Qualifications not saving | Table doesn't exist | Run `php artisan migrate` |
| Avatar path broken | Storage link issue | Check `public/storage` symlink exists |

## After Testing

If everything works:
✅ Data persists after page refresh
✅ All fields update correctly
✅ Avatar displays correctly
✅ No console errors

Then the implementation is complete and working!
