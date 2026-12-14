import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, PlayCircle, FileText, CheckSquare, ArrowLeft, ArrowRight, Home, Book } from 'lucide-react';
import VideoPlayer from '@/components/learning/VideoPlayer';
import QuizSection from '@/components/learning/QuizSection';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { getAllWeekIds, getAllDays, getWeekTitle } from '@/utils/weekUtils';

const StudentCourseContent = () => {
  const { courseId, moduleId, weekId, dayId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [currentModule, setCurrentModule] = useState(null);
  const [currentWeekId, setCurrentWeekId] = useState(null);
  const [currentDay, setCurrentDay] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [resources, setResources] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [contentType, setContentType] = useState('video'); // 'video', 'quiz', or 'resources'
  
  // Fetch course, modules, and initial content
  useEffect(() => {
    const fetchCourseDetails = async () => {
      if (!courseId) return;
      
      try {
        setIsLoading(true);
        
        // Fetch course
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*')
          .eq('id', courseId)
          .single();
        
        if (courseError) throw courseError;
        setCourse(courseData);
        
        // Fetch modules
        const { data: modulesData, error: modulesError } = await supabase
          .from('modules')
          .select('*')
          .eq('course_id', courseId)
          .order('order_index', { ascending: true });
        
        if (modulesError) throw modulesError;
        setModules(modulesData || []);
        
        // If moduleId is provided, set current module
        if (moduleId) {
          const selectedModule = modulesData?.find(m => m.id === moduleId);
          setCurrentModule(selectedModule);
          
          // Set week and day
          if (weekId) {
            setCurrentWeekId(Number(weekId));
            if (dayId) {
              setCurrentDay(dayId);
            } else {
              // Default to first day
              setCurrentDay('Monday');
            }
          } else {
            // Default to first week
            setCurrentWeekId(1);
            setCurrentDay('Monday');
          }
        } else if (modulesData?.length > 0) {
          // Default to first module
          setCurrentModule(modulesData[0]);
          setCurrentWeekId(1);
          setCurrentDay('Monday');
        }
      } catch (error) {
        console.error('Error fetching course details:', error);
        toast({
          title: 'Error loading course',
          description: 'Could not load the course details.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCourseDetails();
  }, [courseId, moduleId, weekId, dayId]);
  
  // Fetch lesson content when module, week, or day changes
  useEffect(() => {
    const fetchLessonContent = async () => {
      if (!currentModule || !currentWeekId || !currentDay) return;
      
      try {
        setIsLoading(true);
        
        // Calculate day index for ordering
        const days = getAllDays();
        const dayIndex = days.indexOf(currentDay);
        
        // For Quiz day (not in regular days array)
        if (currentDay === 'Quiz') {
          setContentType('quiz');
          
          // Fetch quiz data for this module and week
          const { data: quizData, error: quizError } = await supabase
            .from('lessons')
            .select('*, quiz_questions(*)')
            .eq('module_id', currentModule.id)
            .eq('week_id', currentWeekId.toString())
            .eq('type', 'quiz')
            .order('order_index', { ascending: true })
            .limit(1);
            
          if (quizError) throw quizError;
          
          if (quizData && quizData.length > 0) {
            setLesson(quizData[0]);
            setQuizQuestions(quizData[0].quiz_questions || []);
          } else {
            setLesson(null);
            setQuizQuestions([]);
          }
        } else {
          // Fetch regular lesson for this day
          const { data: lessonData, error: lessonError } = await supabase
            .from('lessons')
            .select('*')
            .eq('module_id', currentModule.id)
            .eq('week_id', currentWeekId.toString())
            .eq('type', 'video')
            .ilike('title', `%${currentDay}%`) // This is a simple approach; you might need a more specific query
            .limit(1);
            
          if (lessonError) throw lessonError;
          
          if (lessonData && lessonData.length > 0) {
            setLesson(lessonData[0]);
            setContentType('video');
            
            // Fetch resources for this lesson
            const { data: resourcesData, error: resourcesError } = await supabase
              .from('resources')
              .select('*')
              .eq('lesson_id', lessonData[0].id);
              
            if (resourcesError) throw resourcesError;
            setResources(resourcesData || []);
          } else {
            setLesson(null);
            setResources([]);
          }
        }
      } catch (error) {
        console.error('Error fetching lesson content:', error);
        toast({
          title: 'Error loading content',
          description: 'Could not load the lesson content.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchLessonContent();
  }, [currentModule, currentWeekId, currentDay]);
  
  // Navigate to specific content
  const navigateToContent = (moduleId, weekId, day) => {
    setCurrentModule(modules.find(m => m.id === moduleId));
    setCurrentWeekId(weekId);
    setCurrentDay(day);
    navigate(`/student/courses/${courseId}/content/${moduleId}/${weekId}/${day}`);
  };
  
  // Check if content is locked
  const isContentLocked = (lesson) => {
    // Explicit check for boolean true to handle undefined/null values
    return lesson?.is_locked === true;
  };
  
  // Handle tab change
  const handleTabChange = (tab) => {
    setContentType(tab);
  };
  
  // Content area display
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 w-full rounded mb-4"></div>
          <div className="h-4 bg-gray-200 w-3/4 mb-2 rounded"></div>
          <div className="h-4 bg-gray-200 w-1/2 mb-2 rounded"></div>
        </div>
      );
    }
    
    if (!lesson) {
      return (
        <Alert className="bg-yellow-50 border-yellow-200">
          <AlertDescription>
            No content is available for this day. Please select another day or contact support.
          </AlertDescription>
        </Alert>
      );
    }
    
    if (isContentLocked(lesson)) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Lock className="h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-xl font-medium mb-2">Content Locked</h3>
          <p className="text-gray-500 mb-6">This content is currently locked by your instructor.</p>
          <Button variant="outline" onClick={() => navigate(`/student/courses/${courseId}`)}>
            Return to Course Overview
          </Button>
        </div>
      );
    }
    
    switch (contentType) {
      case 'video':
        return (
          <div>
            {lesson.video_id && (
              <VideoPlayer 
                lessonData={{
                  title: lesson.title || '',
                  subtitle: lesson.subtitle || '',
                  videoType: lesson.video_type || 'youtube',
                  videoId: lesson.video_id,
                  videoTitle: lesson.title || '',
                  videoDescription: lesson.content || '',
                  resources: resources.map(resource => ({
                    name: resource.name || 'Resource',
                    type: resource.type || 'Document',
                    size: resource.size || 'Unknown'
                  }))
                }}
              />
            )}
            <h2 className="text-xl font-bold mt-4">{lesson.title}</h2>
            {lesson.subtitle && (
              <p className="text-gray-600 mb-4">{lesson.subtitle}</p>
            )}
            <div className="prose mt-6 max-w-none">
              {lesson.content}
            </div>
          </div>
        );
        
      case 'resources':
        return (
          <div>
            <h2 className="text-xl font-bold mb-4">Lesson Resources</h2>
            {resources.length > 0 ? (
              <div className="space-y-3">
                {resources.map((resource) => (
                  <Card key={resource.id}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center">
                        <FileText className="h-5 w-5 text-blue-500 mr-3" />
                        <div>
                          <p className="font-medium">{resource.name}</p>
                          <p className="text-sm text-gray-500">{resource.type} • {resource.size || 'Unknown size'}</p>
                        </div>
                      </div>
                      <Button size="sm" asChild>
                        <a href={resource.url} target="_blank" rel="noreferrer">Download</a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No resources available for this lesson.</p>
            )}
          </div>
        );
        
      case 'quiz':
        return (
          <div>
            <h2 className="text-xl font-bold mb-4">Week {currentWeekId} Quiz</h2>
            <QuizSection 
              lessonId={lesson.id}
              onComplete={(score) => {
                toast({
                  title: "Quiz Completed",
                  description: `You scored ${score} points!`,
                });
              }}
              completed={false}
            />
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <DashboardLayout>
      <div className="container py-6">
        {/* Breadcrumb navigation */}
        <div className="flex items-center gap-2 mb-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/student/dashboard">
              <Home className="h-4 w-4 mr-1" /> Dashboard
            </Link>
          </Button>
          <span className="text-gray-400">/</span>
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/student/courses/${courseId}`}>
              <Book className="h-4 w-4 mr-1" /> {course?.title || 'Course'}
            </Link>
          </Button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar navigation */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader className="px-4 py-3">
                <CardTitle className="text-lg">Course Content</CardTitle>
              </CardHeader>
              <CardContent className="px-2 py-1">
                {modules.map((module) => (
                  <div key={module.id} className="mb-4">
                    <div className={`px-3 py-2 font-medium ${currentModule?.id === module.id ? 'text-purple-700' : 'text-gray-700'}`}>
                      {module.title}
                    </div>
                    
                    {currentModule?.id === module.id && (
                      <div className="ml-3 space-y-1 mt-1">
                        {getAllWeekIds().map((weekId) => (
                          <div key={weekId}>
                            <div className={`px-3 py-1.5 rounded-md text-sm font-medium ${currentWeekId === weekId ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-50'}`}
                              onClick={() => setCurrentWeekId(weekId)}
                            >
                              {getWeekTitle(module, weekId)}
                            </div>
                            
                            {currentWeekId === weekId && (
                              <div className="ml-3 space-y-0.5 mt-1 mb-3">
                                {getAllDays().map((day) => (
                                  <div 
                                    key={day}
                                    className={`px-3 py-1.5 text-xs rounded-md cursor-pointer ${currentDay === day ? 'bg-purple-100 text-purple-700' : 'hover:bg-gray-50 text-gray-600'}`}
                                    onClick={() => setCurrentDay(day)}
                                  >
                                    {day}
                                  </div>
                                ))}
                                <div 
                                  className={`px-3 py-1.5 text-xs rounded-md cursor-pointer ${currentDay === 'Quiz' ? 'bg-green-100 text-green-700' : 'hover:bg-gray-50 text-gray-600'}`}
                                  onClick={() => setCurrentDay('Quiz')}
                                >
                                  Quiz
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          
          {/* Main content area */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>
                    {course?.title} - {currentModule?.title} - {getWeekTitle(currentModule, currentWeekId)}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {/* Content type tabs */}
                {currentDay !== 'Quiz' && (
                  <Tabs value={contentType} onValueChange={handleTabChange} className="mb-6">
                    <TabsList>
                      <TabsTrigger value="video">
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Lecture
                      </TabsTrigger>
                      <TabsTrigger value="resources">
                        <FileText className="h-4 w-4 mr-2" />
                        Resources
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                )}
                
                {/* Content display */}
                {renderContent()}
              </CardContent>
            </Card>
            
            {/* Navigation buttons */}
            <div className="flex justify-between mt-6">
              <Button variant="outline" onClick={() => {
                // Logic to navigate to previous content
                // This would need to be implemented based on your navigation structure
                toast({
                  title: 'Previous Content',
                  description: 'Navigation to previous content is coming soon',
                });
              }}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              <Button onClick={() => {
                // Logic to navigate to next content
                // This would need to be implemented based on your navigation structure
                toast({
                  title: 'Next Content',
                  description: 'Navigation to next content is coming soon',
                });
              }}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentCourseContent;
