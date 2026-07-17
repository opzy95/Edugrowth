import api from '../axios.js';
import { getCourses } from './courseservice.js';
import { getLessonsByCourse } from './lessonservice.js';

export const getTutorDashboardStats = async () => {
  try {
    console.log('[Dashboard] Loading dashboard stats...');
    
    const coursesResult = await getCourses();
    if (!coursesResult.success || !coursesResult.data || coursesResult.data.length === 0) {
      console.log('[Dashboard] No courses found');
      return {
        success: false,
        data: {
          totalStudents: 0,
          totalLessons: 0,
          awaitingResponse: 0,
          upcomingLessons: [],
          recentActivity: [],
        },
      };
    }

    const courses = coursesResult.data;
    console.log(`[Dashboard] Found ${courses.length} courses`);

    let totalLessons = 0;
    let allLessons = [];
    let totalStudents = 0;

    for (const course of courses) {
      try {
        console.log(`[Dashboard] Loading lessons for course: ${course.id}`);
        const lessonsResult = await getLessonsByCourse(course.id);
        
        if (lessonsResult.success && lessonsResult.data && lessonsResult.data.length > 0) {
          const courseLessons = lessonsResult.data.map(lesson => ({
            id: lesson.id,
            title: lesson.title,
            description: lesson.description || '',
            date: lesson.created_at || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            course_id: course.id,
            course_name: course.title || course.name,
          }));
          allLessons = allLessons.concat(courseLessons);
          totalLessons += lessonsResult.data.length;
          console.log(`[Dashboard] Course "${course.title}": ${lessonsResult.data.length} lessons`);
        }
        
        totalStudents += (course.students_count || course.enrollment_count || 0);
      } catch (error) {
        console.warn(`[Dashboard] Error loading course ${course.id}:`, error?.message);
      }
    }

    console.log(`[Dashboard] Total lessons: ${totalLessons}, Total students: ${totalStudents}`);

    return {
      success: true,
      data: {
        totalStudents: totalStudents,
        totalLessons: totalLessons,
        awaitingResponse: 0,
        upcomingLessons: allLessons.slice(0, 5),
        recentActivity: [],
      },
    };
  } catch (error) {
    console.error('[Dashboard] Error:', error);
    return {
      success: false,
      data: {
        totalStudents: 0,
        totalLessons: 0,
        awaitingResponse: 0,
        upcomingLessons: [],
        recentActivity: [],
      },
    };
  }
};
