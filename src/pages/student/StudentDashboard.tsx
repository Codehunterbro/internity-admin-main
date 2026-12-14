
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Clock, ArrowRight, Lock, Unlock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        
        // Fetch all available courses for students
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
          description: 'Failed to load available courses. Please refresh the page.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCourses();
  }, []);
  
  return (
    <DashboardLayout>
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        
        <Tabs defaultValue="my-courses" className="mb-8">
          <TabsList className="mb-4">
            <TabsTrigger value="my-courses">My Courses</TabsTrigger>
            <TabsTrigger value="available-courses">Available Courses</TabsTrigger>
          </TabsList>
          
          <TabsContent value="my-courses">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                    <CardHeader>
                      <div className="h-6 bg-gray-200 w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 w-1/2"></div>
                    </CardHeader>
                    <CardFooter>
                      <div className="h-10 bg-gray-200 w-full rounded-md"></div>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                  <h2 className="text-xl font-semibold mb-2">No enrolled courses yet</h2>
                  <p className="text-gray-500 mb-6">Browse available courses and enroll to start learning</p>
                  <Button>
                    <Link to="/courses">Browse Courses</Link>
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="available-courses">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                    <CardHeader>
                      <div className="h-6 bg-gray-200 w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 w-1/2"></div>
                    </CardHeader>
                    <CardFooter>
                      <div className="h-10 bg-gray-200 w-full rounded-md"></div>
                    </CardFooter>
                  </Card>
                ))
              ) : courses.length > 0 ? (
                courses.map((course) => (
                  <Card key={course.id} className="overflow-hidden flex flex-col">
                    {course.image ? (
                      <img 
                        src={course.image} 
                        alt={course.title} 
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="h-48 bg-purple-100 flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-purple-300" />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{course.title}</CardTitle>
                      <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <Clock className="mr-1 h-4 w-4" />
                        <span>{course.duration || '8 weeks'}</span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="w-full" asChild>
                        <Link to={`/student/courses/${course.id}`}>
                          View Course <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                  <h2 className="text-xl font-semibold mb-2">No courses available</h2>
                  <p className="text-gray-500">Check back soon for new courses</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
