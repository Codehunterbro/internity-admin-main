import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, Edit2, Trash2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import AchievementUpload from '@/components/admin/AchievementUpload';
import AchievementsList from '@/components/admin/AchievementsList';

const AdminStudentProfile = () => {
  const { studentId } = useParams();
  const [activeTab, setActiveTab] = useState("profile");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch student profile data
  const { data: profile } = useQuery({
    queryKey: ['student-profile', studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', studentId)
        .single();
      if (error) throw error;
      return data;
    }
  });

  // Fetch student's purchased courses with progress
  const { data: enrolledCourses } = useQuery({
    queryKey: ['student-courses-with-progress', studentId],
    queryFn: async () => {
      // First get purchased courses
      const { data: purchasedCourses, error: purchasedError } = await supabase
        .from('purchased_courses')
        .select('*')
        .eq('user_id', studentId);
      if (purchasedError) throw purchasedError;

      // For each purchased course, get the total lessons and completed progress
      const coursesWithProgress = await Promise.all((purchasedCourses || []).map(async (course) => {
        // Get total lessons for this course
        const { data: modules } = await supabase
          .from('modules')
          .select('id')
          .eq('course_id', course.course_id);

        let totalLessons = 0;
        if (modules) {
          for (const module of modules) {
            const { count } = await supabase
              .from('lessons')
              .select('*', { count: 'exact', head: true })
              .eq('module_id', module.id);
            totalLessons += count || 0;
          }
        }

        // Get completed lessons for this student and course
        const { data: completedLessons } = await supabase
          .from('lesson_progress')
          .select('id')
          .eq('user_id', studentId)
          .eq('course_id', course.course_id)
          .eq('status', 'completed');

        const completedCount = completedLessons?.length || 0;
        const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        return {
          ...course,
          totalLessons,
          completedLessons: completedCount,
          progress
        };
      }));

      return coursesWithProgress;
    }
  });

  // Fetch student's project submissions
  const { data: projectHistory } = useQuery({
    queryKey: ['student-projects', studentId],
    queryFn: async () => {
      // Fetch minor projects
      const { data: minorProjects, error: minorError } = await supabase
        .from('minor_projects')
        .select(`
          id,
          title,
          submission_date,
          status,
          score,
          feedback,
          module_id,
          modules!inner(
            title,
            course_id,
            courses!inner(title)
          )
        `)
        .eq('user_id', studentId)
        .order('submission_date', { ascending: false });

      // Fetch major projects
      const { data: majorProjects, error: majorError } = await supabase
        .from('major_projects')
        .select(`
          id,
          submission_date,
          status,
          score,
          feedback,
          module_id,
          modules!inner(
            title,
            course_id,
            courses!inner(title)
          )
        `)
        .eq('user_id', studentId)
        .order('submission_date', { ascending: false });

      // Combine and format projects
      const allProjects = [
        ...(minorProjects || []).map(project => ({
          ...project,
          projectType: 'Minor Project',
          projectTitle: project.title || 'Minor Project',
          courseName: project.modules?.courses?.title || 'Unknown Course',
          moduleName: project.modules?.title || 'Unknown Module'
        })),
        ...(majorProjects || []).map(project => ({
          ...project,
          projectType: 'Major Project',
          projectTitle: 'Major Project',
          courseName: project.modules?.courses?.title || 'Unknown Course',
          moduleName: project.modules?.title || 'Unknown Module'
        }))
      ].sort((a, b) => new Date(b.submission_date || 0).getTime() - new Date(a.submission_date || 0).getTime());

      return allProjects;
    }
  });

  // Fetch attendance data from attendance table
  const { data: attendanceData } = useQuery({
    queryKey: ['student-attendance', studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance')
        .select('status')
        .eq('user_id', studentId);
      
      if (error) throw error;
      
      const presentCount = data?.filter(a => a.status === 'present').length || 0;
      const absentCount = data?.filter(a => a.status === 'absent').length || 0;
      
      return { presentCount, absentCount };
    }
  });

  // Get the student's initials for avatar fallback
  const getInitials = (name?: string) => {
    if (!name) return 'ST';
    return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
  };

  const handleAchievementAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link to="/admin/students" className="inline-flex items-center text-sm text-gray-500 hover:text-brand-purple mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Students
        </Link>
        
        <h1 className="text-3xl font-bold">Student Profile</h1>
      </div>

      <Tabs defaultValue="profile" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Profile Information</TabsTrigger>
          <TabsTrigger value="courses">Courses Enrolled</TabsTrigger>
          <TabsTrigger value="projects">Project History</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>
        
        {/* Profile Information */}
        <TabsContent value="profile" className="space-y-4">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-100 p-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Student avatar and basic info */}
              <div className="flex flex-col items-center">
                <div className="w-32 h-32 rounded-lg overflow-hidden mb-3">
                  <Avatar className="w-full h-full">
                    <AvatarImage src={profile?.profile_picture} alt={profile?.full_name || 'Student'} />
                    <AvatarFallback className="bg-brand-purple text-white text-xl">
                      {getInitials(profile?.full_name)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <h2 className="text-xl font-bold">{profile?.full_name || 'Unknown Student'}</h2>
                <div className="text-sm text-muted-foreground mt-1">{profile?.id}</div>
              </div>
              
              {/* Attendance info */}
              <div className="flex-1">
                <h3 className="font-medium mb-4">Attendance Count</h3>
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex flex-col items-center p-4 bg-green-50 rounded-lg">
                    <span className="text-green-600 text-2xl font-bold">{attendanceData?.presentCount || 0}</span>
                    <span className="text-xs text-green-600">Present</span>
                  </div>
                  <div className="flex flex-col items-center p-4 bg-red-50 rounded-lg">
                    <span className="text-red-600 text-2xl font-bold">{attendanceData?.absentCount || 0}</span>
                    <span className="text-xs text-red-600">Absent</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="text-red-500 hover:bg-red-50 hover:text-red-600 border-red-200">
              <Trash2 className="h-4 w-4 mr-1" /> Suspend Account
            </Button>
            <Button className="bg-brand-purple hover:bg-brand-purple/90">
              <Edit2 className="h-4 w-4 mr-1" /> Edit Profile
            </Button>
          </div>
        </TabsContent>
        
        {/* Courses Enrolled */}
        <TabsContent value="courses" className="space-y-4">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-100 p-6">
            <h2 className="text-lg font-medium mb-4">Enrolled Courses</h2>
            
            <div className="grid gap-6">
              {enrolledCourses?.map((course) => (
                <div key={course.id} className="border border-gray-100 rounded-lg p-4">
                  <h3 className="text-lg font-medium mb-3">{course.title}</h3>
                  
                  {/* Progress information */}
                  <div className="flex items-center gap-6 mb-4">
                    <div className="relative w-24 h-24">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          fill="none" 
                          stroke="#eee" 
                          strokeWidth="15" 
                        />
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          fill="none" 
                          stroke="#22c55e" 
                          strokeWidth="15" 
                          strokeDasharray={`${2 * Math.PI * 40 * (course.progress / 100)} ${2 * Math.PI * 40 * (1 - course.progress / 100)}`}
                          strokeDashoffset={2 * Math.PI * 40 * 0.25} 
                          transform="rotate(-90 50 50)" 
                        />
                        <text 
                          x="50" 
                          y="55" 
                          textAnchor="middle" 
                          fontSize="20" 
                          fontWeight="bold" 
                          fill="#22c55e"
                        >
                          {course.progress}%
                        </text>
                      </svg>
                    </div>
                    
                    <div>
                      <div className="text-lg font-medium text-green-600">
                        {course.completedLessons}/{course.totalLessons} lectures completed
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Enrolled on {new Date(course.purchased_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {(!enrolledCourses || enrolledCourses.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  No courses enrolled yet.
                </div>
              )}
            </div>
          </div>
        </TabsContent>
        
        {/* Project History */}
        <TabsContent value="projects" className="space-y-4">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-100 p-6">
            <h2 className="text-lg font-medium mb-4">Project History</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Project Title</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Course</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Submission Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {projectHistory?.map((project) => (
                    <tr key={`${project.projectType}-${project.id}`} className="border-b border-gray-100 last:border-b-0">
                      <td className="py-3 px-4 text-sm">
                        <div>
                          <div className="font-medium">{project.projectTitle}</div>
                          <div className="text-xs text-gray-500">{project.projectType}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{project.courseName}</td>
                      <td className="py-3 px-4 text-sm">
                        {project.submission_date ? new Date(project.submission_date).toLocaleDateString() : 'Not submitted'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          project.status === 'submitted' ? 'bg-green-100 text-green-800' :
                          project.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                          project.status === 'approved' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {project.status || 'Not submitted'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {project.score || 'Not graded'}
                      </td>
                    </tr>
                  ))}
                  
                  {(!projectHistory || projectHistory.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-gray-500">
                        No project submissions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
        
        {/* Achievements */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium">Student Achievements</h2>
              <AchievementUpload 
                studentId={studentId!} 
                onAchievementAdded={handleAchievementAdded}
              />
            </div>
            
            <AchievementsList 
              studentId={studentId!} 
              refreshTrigger={refreshTrigger}
            />
          </div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminStudentProfile;
