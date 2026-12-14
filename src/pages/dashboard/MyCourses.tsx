
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, CalendarDays, Eye, FileText } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import CourseCard from '@/components/dashboard/CourseCard';
import { Button } from '@/components/ui/button';
import { format, addDays, subDays, isSameDay } from 'date-fns';
import { DatePicker } from '@/components/ui/date-picker';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const MyCourses = () => {
  // State for courses
  const [myCourses, setMyCourses] = useState([]);
  const [publicCourses, setPublicCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Current date for schedule
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(format(new Date(), 'MMMM'));
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [weekDates, setWeekDates] = useState<Date[]>([]);

  // Fetch courses when component mounts
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsLoading(true);
        
        // Fetch all available courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (coursesError) throw coursesError;
        
        // Fetch user's purchased courses (if authenticated)
        // In a real app, this would check user authentication status
        const { data: purchasedData, error: purchasedError } = await supabase
          .from('purchased_courses')
          .select('*')
          .order('purchased_at', { ascending: false });
        
        // Set public courses for browsing
        setPublicCourses(coursesData || []);
        
        // If we could fetch purchased courses, set those too
        if (!purchasedError && purchasedData) {
          setMyCourses(purchasedData);
        }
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
    
    fetchCourses();
  }, []);

  // Generate week dates
  useEffect(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      dates.push(addDays(new Date(), i));
    }
    setWeekDates(dates);
  }, []);

  // Mock course schedule - adding isLive property to all items
  const courseSchedule = [
    { day: 4, dayName: 'Mon', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: true }
    ]},
    { day: 5, dayName: 'Tue', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
    { day: 6, dayName: 'Wed', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
    { day: 7, dayName: 'Thu', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
    { day: 8, dayName: 'Fri', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
    { day: 9, dayName: 'Sat', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
    { day: 10, dayName: 'Sun', courses: [
      { title: 'Introduction to Python', category: 'DATA SCIENCE', courseTitle: 'Python', time: '11AM - 11:45AM', details: 'Basics, syntax, and installation', isLive: false }
    ]},
  ];

  // Mock data for different courses in the schedule
  const courseCategoryMap = {
    "DATA SCIENCE": "Python",
    "APP DESIGNING": "UI/UX"
  };

  // Navigate to previous week
  const prevWeek = () => {
    setWeekDates(weekDates.map(date => subDays(date, 7)));
  };

  // Navigate to next week
  const nextWeek = () => {
    setWeekDates(weekDates.map(date => addDays(date, 7)));
  };

  // Scroll horizontally
  const scrollLeft = () => {
    document.getElementById('date-scroll-area')?.scrollBy({ left: -200, behavior: 'smooth' });
  };

  const scrollRight = () => {
    document.getElementById('date-scroll-area')?.scrollBy({ left: 200, behavior: 'smooth' });
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-8">
        {/* Schedule Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Schedule</h2>
          </div>
          
          <div className="flex justify-center items-center mb-6 relative">
            <div className="absolute right-0 top-0 flex items-center gap-2">
              <button onClick={scrollLeft} className="p-1 rounded-md hover:bg-gray-100">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button onClick={scrollRight} className="p-1 rounded-md hover:bg-gray-100">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-semibold">{currentMonth} {currentYear}</h3>
              <Button variant="outline" className="h-9 w-9 p-0 flex items-center justify-center">
                <CalendarDays className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Horizontal Date Navigation */}
          <div className="mb-6 overflow-hidden" id="date-scroll-area">
            <ScrollArea className="w-full">
              <div className="min-w-max">
                <div className="grid grid-cols-7 gap-2 text-center">
                  {weekDates.map((date, index) => (
                    <div key={`day-${index}`} className="text-sm font-medium text-gray-500">
                      {format(date, 'EEE')}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2 mt-1">
                  {weekDates.map((date, index) => {
                    const isSelected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, new Date());
                    
                    return (
                      <button
                        key={`date-${index}`}
                        onClick={() => setSelectedDate(date)}
                        className={`py-2 rounded-md transition-colors ${
                          isSelected 
                            ? 'bg-brand-purple text-white' 
                            : isToday 
                            ? 'bg-gray-200 text-gray-800' 
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        <span className="text-lg font-medium">{format(date, 'd')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </ScrollArea>
          </div>
          
          {/* Course Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, colIndex) => (
              <div key={colIndex} className="space-y-4">
                {colIndex === 0 && (
                  <div className="text-center py-2 bg-gray-100 text-gray-500 text-sm font-medium">
                    DATA SCIENCE
                    <div className="font-bold text-black">Python</div>
                  </div>
                )}
                {colIndex === 1 && (
                  <div className="text-center py-2 bg-gray-100 text-gray-500 text-sm font-medium">
                    APP DESIGNING
                    <div className="font-bold text-black">UI/UX</div>
                  </div>
                )}
                {colIndex === 2 && (
                  <div className="text-center py-2 bg-gray-100 text-gray-500 text-sm font-medium">
                    DATA SCIENCE
                    <div className="font-bold text-black">Python</div>
                  </div>
                )}
                
                <div className="border rounded-md p-3">
                  <div className="flex flex-col">
                    <div className="mb-2">
                      <div className="text-sm font-medium">Introduction to Python</div>
                      <div className="text-xs text-gray-500">Basics, syntax, and installation</div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-1">
                      {colIndex === 0 ? (
                        <div className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span> Live
                        </div>
                      ) : (
                        <div className="text-xs text-gray-500">11AM - 11:45AM</div>
                      )}
                      
                      <div className="flex gap-1">
                        {!(colIndex === 0) && (
                          <>
                            <button className="text-xs py-0.5 px-1 bg-purple-100 text-purple-700 rounded flex items-center">
                              <FileText className="h-3 w-3 mr-0.5" /> Notes
                            </button>
                            <button className="text-xs py-0.5 px-1 bg-gray-100 text-gray-700 rounded flex items-center">
                              <Eye className="h-3 w-3 mr-0.5" /> Watch
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* My Courses Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6">My Courses</h2>
          
          {isLoading && (
            <div className="flex justify-center py-8">
              <p className="text-gray-500">Loading courses...</p>
            </div>
          )}
          
          {!isLoading && myCourses.length === 0 && (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <h3 className="text-xl font-medium mb-2">You haven't enrolled in any courses yet</h3>
              <p className="text-gray-500 mb-6">Browse our available courses below and start your learning journey!</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myCourses.map((course) => (
              <CourseCard
                key={course.id}
                id={course.id}
                title={course.title}
                image={course.image || "/placeholder.svg"}
                progress={(course.lessonscompleted / (course.totallessons || 1)) * 100}
                totalLessons={course.totallessons || 0}
                completedLessons={course.lessonscompleted || 0}
                duration={course.duration || "6 weeks"}
              />
            ))}
          </div>
        </div>
        
        {/* Available Courses Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Available Courses</h2>
          
          {isLoading && (
            <div className="flex justify-center py-8">
              <p className="text-gray-500">Loading courses...</p>
            </div>
          )}
          
          {!isLoading && publicCourses.length === 0 && (
            <div className="flex justify-center py-8">
              <p className="text-gray-500">No courses available at the moment.</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-lg overflow-hidden border border-gray-100 hover:border-brand-purple/20 hover:shadow-md transition-all hover:-translate-y-1 cursor-pointer"
                onClick={() => {
                  // In a real app, navigate to course detail
                  // navigate(`/courses/${course.id}`);
                }}
              >
                <div className="aspect-video bg-gray-100 relative">
                  <img
                    src={course.image || "/placeholder.svg"}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-2">{course.title}</h3>
                  <p className="text-sm text-gray-500 mb-2 line-clamp-2">{course.description}</p>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{course.duration || "6 weeks"}</span>
                    <span className="font-medium text-brand-purple">${course.price || 0}</span>
                  </div>
                  <div className="mt-4">
                    <Button 
                      size="sm"
                      className="w-full bg-brand-purple hover:bg-brand-purple/90 text-xs"
                    >
                      Enroll Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyCourses;
