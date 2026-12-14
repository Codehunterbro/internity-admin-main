import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileText, Download, CheckCircle, Circle, ExternalLink } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import CourseSidebar from '@/components/learning/CourseSidebar';
import QuizSection from '@/components/learning/QuizSection';
import VideoPlayer from '@/components/learning/VideoPlayer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { getLessonById } from '@/services/lessonContentService';

// Define some mock data for the course modules
const mockModules = [
  {
    id: 1,
    title: 'MODULE 1: Web Development Fundamentals',
    lessons: [
      {
        id: 1,
        title: 'Week 1: HTML & CSS Basics',
        type: 'video' as const,
        duration: '',
        isCompleted: true,
        isLocked: false,
        items: [
          {
            id: 101,
            title: 'Day 1: HTML Fundamentals',
            type: 'video' as const,
            status: 'Completed',
            duration: '15 min',
          },
          {
            id: 102,
            title: 'Day 2: CSS Basics',
            type: 'video' as const,
            status: '25% completed',
            duration: '12 min',
          },
          {
            id: 103,
            title: 'Day 3: Layout & Positioning',
            type: 'reading' as const,
            status: 'Not started',
            duration: '10 min',
          },
          {
            id: 104,
            title: 'Day 4: Forms & Tables',
            type: 'reading' as const,
            status: 'Not started',
            duration: '10 min',
          },
          {
            id: 105,
            title: 'Day 5: CSS Frameworks',
            type: 'video' as const,
            status: 'Not started',
            duration: '18 min',
          },
          {
            id: 106,
            title: 'Day 6: LIVE CLASS',
            type: 'video' as const,
            status: 'Upcoming',
            duration: '60 min',
          },
          {
            id: 107,
            title: 'Day 7: MINOR PROJECT SUBMISSION',
            type: 'quiz' as const,
            status: 'Not started',
            duration: '120 min',
          },
        ]
      },
      {
        id: 2,
        title: 'Week 2: JavaScript Fundamentals',
        type: 'video' as const,
        duration: '',
        isCompleted: false,
        isLocked: true,
        items: [
          {
            id: 201,
            title: 'Day 1: Intro to JavaScript',
            type: 'video' as const,
            status: 'Not started',
            duration: '15 min',
          },
          {
            id: 202,
            title: 'Day 2: Control Flow',
            type: 'video' as const,
            status: 'Not started',
            duration: '12 min',
          },
        ]
      },
      {
        id: 3,
        title: 'Week 3: Advanced JavaScript',
        type: 'reading' as const,
        duration: '',
        isCompleted: false,
        isLocked: true,
        items: []
      },
      {
        id: 4,
        title: 'Week 4: Responsive Design',
        type: 'quiz' as const,
        duration: '',
        isCompleted: false,
        isLocked: true,
        items: []
      },
    ],
  },
  {
    id: 2,
    title: 'MODULE 2: Frontend Frameworks',
    lessons: [
      {
        id: 5,
        title: 'Week 1: Introduction to React',
        type: 'video' as const,
        duration: '',
        isCompleted: false,
        isLocked: true,
        items: []
      },
    ],
  },
];

// Resources mock data
const mockResources = [
  {
    id: 1,
    title: 'CSS Cheat Sheet',
    fileType: 'PDF',
    fileSize: '1.9 MB',
    url: '#'
  },
  {
    id: 2,
    title: 'HTML Reference Guide',
    fileType: 'PDF',
    fileSize: '2.3 MB',
    url: '#'
  },
  {
    id: 3,
    title: 'Web Design Best Practices',
    fileType: 'PDF',
    fileSize: '1.5 MB',
    url: '#'
  }
];

// Module content mock data
const moduleContent = {
  1: {
    title: 'Web Development Fundamentals',
    description: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript.',
    content: 'This module covers the essential building blocks of modern web development. You\'ll start with HTML for structure, CSS for styling, and then learn JavaScript to make your pages interactive. By the end of this module, you\'ll be able to build basic web pages from scratch.'
  },
  2: {
    title: 'Frontend Frameworks',
    description: 'Explore modern frontend frameworks like React, Vue, and Angular.',
    content: 'In this module, you\'ll learn about frontend frameworks that make complex web applications easier to build and maintain. We\'ll primarily focus on React, the most popular frontend library, while also introducing concepts from other frameworks.'
  }
};

// Week content mock data
const weekContent = {
  1: {
    title: 'HTML & CSS Basics',
    description: 'Learn the core concepts of HTML and CSS for web development.',
    content: 'This week focuses on the fundamentals of HTML for structure and CSS for styling. You\'ll learn how to create semantic markup, style elements, and build responsive layouts. By the end of the week, you\'ll be able to create a basic webpage with proper structure and styling.'
  },
  2: {
    title: 'JavaScript Fundamentals',
    description: 'Introduction to JavaScript programming for the web.',
    content: 'This week introduces JavaScript, the programming language of the web. You\'ll learn about variables, functions, control flow, and how to interact with the DOM. These concepts form the foundation for creating interactive web applications.'
  }
};

const CourseContent = () => {
  const { courseId, lessonId } = useParams();
  const [progress, setProgress] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [viewType, setViewType] = useState<'welcome' | 'module' | 'week' | 'lesson'>('welcome');
  const [activeModuleId, setActiveModuleId] = useState<number | null>(null);
  const [activeWeekId, setActiveWeekId] = useState<number | null>(null);
  const [activeLessonItem, setActiveLessonItem] = useState<number | null>(null);
  const [lessonVideoContent, setLessonVideoContent] = useState<any>(null);

  // Handle module click
  const handleModuleClick = (moduleId: number) => {
    setViewType('module');
    setActiveModuleId(moduleId);
    setActiveWeekId(null);
    setActiveLessonItem(null);
    setLessonVideoContent(null);
    
    // If we have module content, set it
    setActiveLesson({
      title: moduleContent[moduleId as keyof typeof moduleContent]?.title || `Module ${moduleId}`,
      description: moduleContent[moduleId as keyof typeof moduleContent]?.description || '',
      content: moduleContent[moduleId as keyof typeof moduleContent]?.content || ''
    });
  };

  // Handle week (lesson) click
  const handleLessonClick = (moduleId: number, lessonId: number) => {
    setViewType('week');
    setActiveModuleId(moduleId);
    setActiveWeekId(lessonId);
    setActiveLessonItem(null);
    setLessonVideoContent(null);
    
    // If we have week content, set it
    setActiveLesson({
      title: weekContent[lessonId as keyof typeof weekContent]?.title || `Week ${lessonId}`,
      description: weekContent[lessonId as keyof typeof weekContent]?.description || '',
      content: weekContent[lessonId as keyof typeof weekContent]?.content || ''
    });
  };

  // Handle day (item) click
  const handleItemClick = (moduleId: number, lessonId: number, itemId: number) => {
    setViewType('lesson');
    setActiveModuleId(moduleId);
    setActiveWeekId(lessonId);
    setActiveLessonItem(itemId);
    
    // Get lesson content data for the video
    const videoData = getLessonById(itemId);
    setLessonVideoContent(videoData);
  };

  // Simulate loading course data
  useEffect(() => {
    // This would typically be a data fetch operation
    const timer = setTimeout(() => {
      setProgress(30); // Set initial progress
      
      // If no lesson is selected, show welcome screen
      if (viewType === 'welcome') {
        setActiveLesson({
          title: 'Welcome to TechLearn',
          description: 'Get started with your learning journey! Select a module, week, or day from the sidebar to begin exploring course content.',
          content: "This course will guide you through the fundamentals of web development, from HTML and CSS to JavaScript and responsive design. Each module is structured to build your skills progressively. Start by selecting a module from the sidebar to dive into the lessons!"
        });
        return;
      }
      
      // If an individual lesson/day is selected
      if (viewType === 'lesson' && lessonId) {
        // Find the lesson based on lessonId
        for (const module of mockModules) {
          for (const lesson of module.lessons) {
            if (lesson.items) {
              for (const item of lesson.items) {
                if (item.id.toString() === lessonId) {
                  let title = item.title;
                  let description = '';
                  let lessonText = '';
                  
                  if (title.includes('HTML Fundamentals')) {
                    title = 'Getting Started with HTML';
                    description = 'Learn the fundamentals of HTML';
                    lessonText = "In this lesson, you'll learn about HTML basics, including elements, attributes, and document structure.";
                  }
                  
                  if (title.includes('JavaScript')) {
                    title = 'Introduction to JavaScript';
                    description = 'JavaScript basics';
                    lessonText = "Learn the basics of JavaScript programming language.";
                  }
                  
                  setActiveLesson({
                    module: module.title,
                    lesson: lesson.title,
                    title: title,
                    description: description,
                    content: lessonText,
                    id: item.id
                  });
                  
                  // Set lesson video content
                  const videoData = getLessonById(item.id);
                  setLessonVideoContent(videoData);
                  
                  break;
                }
              }
            }
          }
        }
      }
    }, 500);
    
    return () => clearTimeout(timer);
  }, [viewType, lessonId, activeModuleId, activeWeekId, activeLessonItem]);

  const handleToggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleQuizComplete = (score: number) => {
    setQuizCompleted(true);
    // Update progress would happen here in a real application
    setProgress(Math.min(progress + 10, 100));
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Course sidebar */}
      <CourseSidebar 
        modules={mockModules} 
        isCollapsed={isCollapsed} 
        onToggleCollapse={handleToggleCollapse} 
        onModuleClick={handleModuleClick}
        onLessonClick={handleLessonClick}
        onItemClick={handleItemClick}
      />

      {/* Main content area */}
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        {!activeLesson && (
          <div className="flex items-center justify-center h-full">
            <p>Select a lesson to begin</p>
          </div>
        )}

        {activeLesson && (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold mb-2">{activeLesson.title}</h1>
              <p className="text-gray-600 mb-3">{activeLesson.description}</p>
              {viewType === 'lesson' && (
                <div className="flex items-center gap-2">
                  <Progress value={progress} className="h-2 w-64" />
                  <span className="text-sm text-gray-500">{progress}% complete</span>
                </div>
              )}
            </div>

            {/* Content based on view type */}
            {(viewType === 'welcome' || viewType === 'module' || viewType === 'week') && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <p className="text-gray-700 mb-4">{activeLesson.content}</p>
                
                {viewType === 'module' && activeModuleId && (
                  <Accordion type="single" collapsible className="mt-6">
                    {mockModules.find(module => module.id === activeModuleId)?.lessons.map(week => (
                      <AccordionItem key={week.id} value={`week-${week.id}`}>
                        <AccordionTrigger className={week.isLocked ? "text-gray-400" : ""}>
                          {week.title}
                          {week.isLocked && <span className="ml-2 text-xs text-gray-400">(Locked)</span>}
                        </AccordionTrigger>
                        <AccordionContent>
                          {week.isLocked ? (
                            <p className="text-gray-500">This content will be unlocked later.</p>
                          ) : (
                            <p>
                              {week.id === 1 
                                ? "Learn HTML & CSS fundamentals with daily lessons and exercises." 
                                : "Content for this week is coming soon."}
                            </p>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
                
                {viewType === 'week' && activeWeekId && activeModuleId && (
                  <div className="mt-6">
                    <h3 className="font-medium mb-4">Daily Lessons:</h3>
                    <ul className="space-y-3">
                      {mockModules
                        .find(module => module.id === activeModuleId)
                        ?.lessons.find(week => week.id === activeWeekId)
                        ?.items?.map(day => (
                          <li 
                            key={day.id} 
                            className="flex items-center p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                            onClick={() => handleItemClick(activeModuleId, activeWeekId, day.id)}
                          >
                            <div className="mr-3">
                              {day.status === 'Completed' 
                                ? <CheckCircle className="w-5 h-5 text-green-500" />
                                : <Circle className="w-5 h-5 text-gray-300" />
                              }
                            </div>
                            <div>
                              <p className="font-medium">{day.title}</p>
                              <p className="text-sm text-gray-500">{day.type} • {day.duration}</p>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Only show video player if it's a specific day lesson */}
            {viewType === 'lesson' && (
              <>
                {/* Video player section */}
                <VideoPlayer lessonData={lessonVideoContent} />

                {/* Quiz section - directly shown instead of lesson notes */}
                <QuizSection 
                  lessonId={Number(lessonId)} 
                  onComplete={handleQuizComplete} 
                  completed={quizCompleted}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CourseContent;
