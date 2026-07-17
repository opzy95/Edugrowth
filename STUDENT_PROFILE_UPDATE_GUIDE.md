# Student Profile Update - Implementation Guide

## ✅ Frontend Changes

### Profile Fields Updated:
1. **Full Name** - ❌ Read-only (disabled, gray background)
2. **Email Address** - ❌ Read-only (disabled, gray background)
3. **Phone Number** - ✅ Editable (blue focus, white background)
4. **School Name** - ✅ Editable (blue focus, white background)

### Visual Indicators:
- Read-only fields show "Cannot be changed" hint
- Editable fields show "You can edit this" hint
- Read-only fields have gray background
- Editable fields have white background with blue focus

---

## 🔧 Backend Implementation

### Update StudentController

In `app/Http/Controllers/StudentController.php`:

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /**
     * Get student's profile
     */
    public function profile(Request $request)
    {
        $student = auth()->user();
        
        return response()->json([
            'data' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'phone' => $student->phone,
                'school_name' => $student->school_name,
                'grade' => $student->education_level,
                'avatar_url' => $student->avatar_url ?? 'https://i.pravatar.cc/120?img=11',
                'honor_roll' => $student->honor_roll ?? false,
                'created_at' => $student->created_at,
            ]
        ]);
    }

    /**
     * Update student's profile (phone and school_name only)
     */
    public function updateProfile(Request $request)
    {
        $student = auth()->user();
        
        // Validate only phone and school_name
        $validated = $request->validate([
            'phone' => 'nullable|string|max:20',
            'school_name' => 'nullable|string|max:100',
        ]);
        
        // Update only these two fields
        $student->update([
            'phone' => $validated['phone'] ?? $student->phone,
            'school_name' => $validated['school_name'] ?? $student->school_name,
        ]);
        
        return response()->json([
            'data' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'phone' => $student->phone,
                'school_name' => $student->school_name,
                'grade' => $student->education_level,
            ],
            'message' => 'Profile updated successfully'
        ]);
    }

    /**
     * Get student's academic goals
     */
    public function getGoals(Request $request)
    {
        $student = auth()->user();
        $goals = $student->goals()->get();
        
        return response()->json([
            'data' => $goals
        ]);
    }

    /**
     * Add a new goal
     */
    public function storeGoal(Request $request)
    {
        $student = auth()->user();
        
        $validated = $request->validate([
            'title' => 'required|string|max:100',
            'description' => 'nullable|string|max:500',
            'category' => 'nullable|string',
        ]);
        
        $goal = $student->goals()->create($validated);
        
        return response()->json([
            'data' => $goal,
            'message' => 'Goal added successfully'
        ], 201);
    }

    /**
     * Delete a goal
     */
    public function deleteGoal(Request $request, $goalId)
    {
        $student = auth()->user();
        $goal = $student->goals()->findOrFail($goalId);
        $goal->delete();
        
        return response()->json([
            'message' => 'Goal deleted successfully'
        ]);
    }

    /**
     * Get student's growth/XP data
     */
    public function getGrowth(Request $request)
    {
        $student = auth()->user();
        
        // Calculate XP and level from lessons completed
        $lessonsCompleted = $student->lessonProgress()
            ->where('status', 'finished')
            ->count();
        
        $currentXP = $lessonsCompleted * 50; // 50 XP per lesson
        $level = intdiv($currentXP, 500) + 1; // 500 XP per level
        $requiredXP = ($level * 500);
        $currentLevelXP = $currentXP - (($level - 1) * 500);
        
        return response()->json([
            'data' => [
                'student_id' => $student->id,
                'level' => $level,
                'current_xp' => $currentLevelXP,
                'required_xp' => 500,
                'total_xp' => $currentXP,
            ]
        ]);
    }

    /**
     * Update student's account settings
     */
    public function updateSettings(Request $request)
    {
        $student = auth()->user();
        
        $validated = $request->validate([
            'email_notifications' => 'boolean',
            'profile_visibility' => 'boolean',
            'learning_analytics' => 'boolean',
        ]);
        
        $student->update([
            'email_notifications' => $validated['email_notifications'] ?? true,
            'profile_visibility' => $validated['profile_visibility'] ?? false,
            'learning_analytics' => $validated['learning_analytics'] ?? true,
        ]);
        
        return response()->json([
            'data' => [
                'email_notifications' => $student->email_notifications,
                'profile_visibility' => $student->profile_visibility,
                'learning_analytics' => $student->learning_analytics,
            ],
            'message' => 'Settings updated successfully'
        ]);
    }
}
```

### API Routes

Add to `routes/api.php`:

```php
Route::middleware('auth:sanctum')->prefix('student')->group(function () {
    // Profile endpoints
    Route::get('/profile', [StudentController::class, 'profile']);
    Route::put('/profile', [StudentController::class, 'updateProfile']);
    
    // Goals endpoints
    Route::get('/goals', [StudentController::class, 'getGoals']);
    Route::post('/goals', [StudentController::class, 'storeGoal']);
    Route::delete('/goals/{goalId}', [StudentController::class, 'deleteGoal']);
    
    // Growth endpoints
    Route::get('/growth', [StudentController::class, 'getGrowth']);
    
    // Settings endpoints
    Route::put('/settings', [StudentController::class, 'updateSettings']);
});
```

### Database Migrations

Ensure your `users` table has these columns:

```php
Schema::table('users', function (Blueprint $table) {
    $table->string('phone')->nullable()->after('email');
    $table->string('school_name')->nullable()->after('phone');
    $table->string('education_level')->nullable()->after('school_name');
    $table->boolean('honor_roll')->default(false)->after('education_level');
    $table->string('avatar_url')->nullable()->after('honor_roll');
    $table->boolean('email_notifications')->default(true)->after('avatar_url');
    $table->boolean('profile_visibility')->default(false)->after('email_notifications');
    $table->boolean('learning_analytics')->default(true)->after('profile_visibility');
});
```

Or create migration:

```bash
php artisan make:migration add_profile_fields_to_users_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddProfileFieldsToUsersTable extends Migration
{
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable();
            $table->string('school_name')->nullable();
            $table->string('education_level')->nullable();
            $table->boolean('honor_roll')->default(false);
            $table->string('avatar_url')->nullable();
            $table->boolean('email_notifications')->default(true);
            $table->boolean('profile_visibility')->default(false);
            $table->boolean('learning_analytics')->default(true);
        });
    }

    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'phone',
                'school_name',
                'education_level',
                'honor_roll',
                'avatar_url',
                'email_notifications',
                'profile_visibility',
                'learning_analytics',
            ]);
        });
    }
}
```

### Create StudentGoal Model (if not exists)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentGoal extends Model
{
    protected $fillable = ['student_id', 'title', 'description', 'category', 'completed'];
    protected $casts = ['completed' => 'boolean'];
    
    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
```

### Update User Model

Add relationships:

```php
<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    // ... existing code ...
    
    public function goals()
    {
        return $this->hasMany(StudentGoal::class, 'student_id');
    }
    
    public function lessonProgress()
    {
        return $this->hasMany(LessonProgress::class, 'student_id');
    }
}
```

---

## 🧪 Testing

### Test the API with cURL:

```bash
# Get profile
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://127.0.0.1:8000/api/student/profile

# Update profile (only phone and school_name)
curl -X PUT \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+1 (555) 123-4567",
    "school_name": "Harvard University"
  }' \
  http://127.0.0.1:8000/api/student/profile
```

### Expected Response:

```json
{
  "data": {
    "id": 1,
    "name": "Alex Jensen",
    "email": "alex@example.com",
    "phone": "+1 (555) 123-4567",
    "school_name": "Harvard University",
    "grade": "secondary"
  },
  "message": "Profile updated successfully"
}
```

---

## 📋 What Changed

### Frontend:
✅ Name field - Read-only (gray, disabled)
✅ Email field - Read-only (gray, disabled)
✅ Phone field - Editable (white, blue focus)
✅ School name field - Editable (white, blue focus)
✅ Save only sends phone and school_name to backend
✅ Visual hints indicate which fields can be edited

### Backend:
✅ validateProfile() only accepts phone and school_name
✅ Ignores any name or email in the request
✅ Updates only the two allowed fields
✅ Returns success message

---

## 🔒 Security Features

1. **Frontend Validation** - Name/email fields are disabled
2. **Backend Validation** - Only phone and school_name are processed
3. **Database Protection** - Name and email can only be changed by admin
4. **User Feedback** - Clear hints on which fields can be edited

---

## ✨ Summary

Students can now **only edit**:
- Phone number
- School name

Students **cannot edit**:
- Full name
- Email address

When they click "Save Changes", only phone and school_name are sent to the backend and saved to the database.
