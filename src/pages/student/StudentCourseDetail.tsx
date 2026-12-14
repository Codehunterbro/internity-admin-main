
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Clock, Calendar, User, ChevronRight, AlertCircle, Lock, Unlock, Play, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { getAllWeekIds, getWeekTitle } from '@/utils/weekUtils';

const StudentCourseDetail = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  
  useEffect(() => {
    const fetchCourseAndModules = async () => {
      if (!courseId) return;
      
      try {
        setIsLoading(true);
        
        // Fetch course details
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*')
          .eq('id', courseId)
          .single();
        
        if (courseError) throw courseError;
        setCourse(courseData);
        
        // Fetch course modules
        const { data: modulesData, error: modulesError } = await supabase
          .from('modules')
          .select('*')
          .eq('course_id', courseId)
          .order('order_index', { ascending: true });
        
        if (modulesError) throw modulesError;
        setModules(modulesData || []);
        
        // Check if user is enrolled (would need authentication)
        // This is a placeholder for now
        setIsEnrolled(false);
        
      } catch (error) {
        console.error('Error fetching course details:', error);
        toast({
          title: 'Error loading course',
          description: 'Failed to load course details. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCourseAndModules();
  }, [courseId]);

  const handleEnroll = async () => {
    // This would need authentication and payment integration
    toast({
      title: 'Enrollment Coming Soon',
      description: 'This feature will be available shortly.',
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="container py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 w-3/4 mb-4 rounded"></div>
            <div className="h-4 bg-gray-200 w-1/2 mb-8 rounded"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <div className="h-64 bg-gray-200 rounded mb-6"></div>
                <div className="h-4 bg-gray-200 w-full mb-2 rounded"></div>
                <div className="h-4 bg-gray-200 w-full mb-2 rounded"></div>
                <div className="h-4 bg-gray-200 w-3/4 rounded"></div>
              </div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!course) {
    return (
      <DashboardLayout>
        <div className="container py-8">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Course Not Found</h2>
            <p className="text-gray-600 mb-6">The course you're looking for doesn't exist or has been removed</p>
            <Button asChild>
              <Link to="/student/dashboard">Back to Courses</Link>
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Link to="/student/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            Courses
          </Link>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className="text-sm">{course.title}</span>
        </div>
        
        <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            {course.image ? (
              <img 
                src={course.image} 
                alt={course.title}
                className="w-full rounded-lg h-64 object-cover mb-6"
              />
            ) : (
              <div className="w-full rounded-lg h-64 bg-purple-100 flex items-center justify-center mb-6">
                <BookOpen className="h-16 w-16 text-purple-300" />
              </div>
            )}
            
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Course Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{course.description}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Duration</p>
                      <p className="text-sm text-gray-500">{course.duration || '8 weeks'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <User className="h-5 w-5 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Instructor</p>
                      <p className="text-sm text-gray-500">{course.instructor || 'Jane Doe'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <BookOpen className="h-5 w-5 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Category</p>
                      <p className="text-sm text-gray-500">{course.category || 'Development'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Course Curriculum</CardTitle>
                <CardDescription>
                  {isEnrolled ? 'Access all content below' : 'Preview the curriculum (enroll to access all content)'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {modules.map((module, index) => (
                    <AccordionItem key={module.id} value={`module-${module.id}`}>
                      <AccordionTrigger className="py-4">
                        <div className="flex items-center text-left">
                          <span className="font-medium">{module.title}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        {getAllWeekIds().map((weekId) => (
                          <div key={weekId} className="mb-4">
                            <h4 className="font-medium text-sm mb-2">{getWeekTitle(module, weekId)}</h4>
                            <div className="space-y-2 pl-4">
                              {/* Here we'd show actual lessons from the database */}
                              {/* For now showing placeholders */}
                              <div className="flex justify-between items-center p-2 rounded hover:bg-gray-50">
                                <div className="flex items-center">
                                  <Play className="h-4 w-4 text-purple-500 mr-2" />
                                  <span className="text-sm">Introduction to {getWeekTitle(module, weekId)}</span>
                                </div>
                                {!isEnrolled && <Lock className="h-4 w-4 text-gray-400" />}
                              </div>
                              <div className="flex justify-between items-center p-2 rounded hover:bg-gray-50">
                                <div className="flex items-center">
                                  <FileText className="h-4 w-4 text-purple-500 mr-2" />
                                  <span className="text-sm">Resources</span>
                                </div>
                                {!isEnrolled && <Lock className="h-4 w-4 text-gray-400" />}
                              </div>
                              <div className="flex justify-between items-center p-2 rounded hover:bg-gray-50">
                                <div className="flex items-center">
                                  <BookOpen className="h-4 w-4 text-green-500 mr-2" />
                                  <span className="text-sm">Weekly Quiz</span>
                                </div>
                                {!isEnrolled && <Lock className="h-4 w-4 text-gray-400" />}
                              </div>
                            </div>
                          </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
          
          <div>
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>{isEnrolled ? 'You are enrolled' : 'Enroll in this course'}</CardTitle>
                {course.price && (
                  <CardDescription className="text-xl font-bold">
                    ₹{course.price_inr || course.price}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {isEnrolled ? (
                  <Button className="w-full mb-4" asChild>
                    <Link to={`/student/courses/${courseId}/content`}>
                      Continue Learning
                    </Link>
                  </Button>
                ) : (
                  <Button className="w-full mb-4" onClick={handleEnroll}>
                    Enroll Now
                  </Button>
                )}
                
                <div className="space-y-3 mt-6">
                  <h4 className="font-medium text-sm">What you'll learn:</h4>
                  <ul className="space-y-2 text-sm">
                    {course.learning_objectives ? (
                      course.learning_objectives.map((item, i) => (
                        <li key={i} className="flex items-start">
                          <div className="bg-green-100 rounded-full p-1 mr-2 mt-0.5">
                            <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span>{item}</span>
                        </li>
                      ))
                    ) : (
                      ['Learn fundamentals', 'Build real-world projects', 'Get personalized feedback'].map((item, i) => (
                        <li key={i} className="flex items-start">
                          <div className="bg-green-100 rounded-full p-1 mr-2 mt-0.5">
                            <svg className="h-3 w-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span>{item}</span>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentCourseDetail;
