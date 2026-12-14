
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Search, AlertTriangle } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from "@/integrations/supabase/client";
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

const AdminCourses = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchCourses();
  }, []);
  
  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast({
        title: 'Error loading courses',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const filteredCourses = courses.filter(course => 
    course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.short_description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleCreateCourse = () => {
    navigate('/admin/courses/new');
  };

  const handleCourseClick = (courseId) => {
    navigate(`/admin/courses/${courseId}/modules`);
  };

  const deleteCourse = async (courseId, e) => {
    e.stopPropagation(); // Prevent triggering the course click handler
    
    try {
      // First check if there are any modules
      const { data: modules } = await supabase
        .from('modules')
        .select('id')
        .eq('course_id', courseId);
        
      if (modules && modules.length > 0) {
        // Get all module IDs
        const moduleIds = modules.map(module => module.id);
        
        // Delete lessons for each module
        for (const moduleId of moduleIds) {
          // Get lesson IDs first
          const { data: lessons } = await supabase
            .from('lessons')
            .select('id')
            .eq('module_id', moduleId);
            
          if (lessons && lessons.length > 0) {
            const lessonIds = lessons.map(lesson => lesson.id);
            
            // Delete quiz questions for each lesson
            for (const lessonId of lessonIds) {
              await supabase
                .from('quiz_questions')
                .delete()
                .eq('lesson_id', lessonId);
                
              // Delete resources for each lesson
              const { data: resources } = await supabase
                .from('resources')
                .select('*')
                .eq('lesson_id', lessonId);
                
              // First delete files from storage
              if (resources && resources.length > 0) {
                for (const resource of resources) {
                  if (resource.url) {
                    // Extract filename from URL
                    const urlParts = resource.url.split('/');
                    const fileName = urlParts[urlParts.length - 1];
                    
                    // Delete file from storage
                    await supabase.storage
                      .from('course-resources')
                      .remove([fileName]);
                  }
                }
                
                // Then delete resource records
                await supabase
                  .from('resources')
                  .delete()
                  .eq('lesson_id', lessonId);
              }
            }
            
            // Delete all lessons for the module
            await supabase
              .from('lessons')
              .delete()
              .eq('module_id', moduleId);
          }
        }
        
        // Delete all modules for the course
        await supabase
          .from('modules')
          .delete()
          .eq('course_id', courseId);
      }
      
      // Finally delete the course
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);
        
      if (error) throw error;
      
      // Remove from local state
      setCourses(courses.filter(course => course.id !== courseId));
      
      toast({
        title: "Course deleted successfully",
        description: "The course and all its content has been removed",
      });
    } catch (error) {
      console.error('Error deleting course:', error);
      toast({
        title: 'Error deleting course',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold">Courses</h1>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="search"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 w-full"
              />
            </div>
            <Button 
              className="bg-brand-purple hover:bg-brand-purple/90"
              onClick={handleCreateCourse}
            >
              <PlusCircle className="w-4 h-4 mr-2" /> Create Course
            </Button>
          </div>
        </header>

        {courses.length === 0 && !isLoading && (
          <Alert className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You haven't created any courses yet. Click "Create Course" to get started.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Create course card */}
          <Link to="/admin/courses/new" className="h-48 border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center hover:border-brand-purple hover:bg-brand-purple/5 transition-colors">
            <div className="h-12 w-12 rounded-full bg-brand-purple/10 flex items-center justify-center mb-3">
              <PlusCircle className="h-6 w-6 text-brand-purple" />
            </div>
            <span className="text-sm font-medium">Launch a Course</span>
          </Link>

          {/* Loading state */}
          {isLoading && (
            <div className="col-span-full flex justify-center py-8">
              <p className="text-gray-500">Loading courses...</p>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && filteredCourses.length === 0 && searchQuery && (
            <div className="col-span-full flex justify-center py-8">
              <p className="text-gray-500">
                No courses match your search query.
              </p>
            </div>
          )}

          {/* Course cards */}
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-lg overflow-hidden border border-gray-100 hover:border-brand-purple/20 hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer"
              onClick={() => handleCourseClick(course.id)}
            >
              <div className="aspect-video bg-gray-100 relative">
                <img
                  src={course.image || "/placeholder.svg"}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 w-8 p-0 rounded-full"
                    onClick={(e) => deleteCourse(course.id, e)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold mb-2 truncate">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.short_description || course.description}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{course.students || 0} Enrolled</span>
                  <span className="font-medium text-brand-purple">{course.currency || '₹'}{course.price || 0}</span>
                </div>
                <div className="mt-4">
                  <Button 
                    size="sm"
                    className="w-full bg-brand-purple hover:bg-brand-purple/90 text-xs"
                  >
                    Manage Modules
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminCourses;
