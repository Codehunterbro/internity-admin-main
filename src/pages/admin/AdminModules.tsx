import { useState, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Plus, Trash2, Calendar, Clock, PaperclipIcon, Edit, ArrowLeft, CalendarCheck, Lock, Unlock, FileText } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useNavigate, useParams } from 'react-router-dom';
import AddModuleDialog from '@/components/admin/AddModuleDialog';
import DayContent from '@/components/admin/DayContent';
import { toast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { fetchModuleQuizzes } from '@/utils/quizUtils';
import { getWeekTitle, updateWeekLockStatus, isWeekLocked } from '@/utils/weekUtils';
import { Switch } from '@/components/ui/switch';
import ProjectContent from '@/components/admin/ProjectContent';
import { checkColumnExists } from '@/utils/databaseUtils';

// Days of the week
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const AdminModules = () => {
  const navigate = useNavigate();
  const {
    courseId
  } = useParams();
  const [showAddModule, setShowAddModule] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [modules, setModules] = useState([]);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDuration, setCourseDuration] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [moduleQuizzes, setModuleQuizzes] = useState({});
  const [weekLockStatus, setWeekLockStatus] = useState({});
  const [quizLockStatus, setQuizLockStatus] = useState({});
  const [showMinorProject, setShowMinorProject] = useState(false);
  const [showMajorProject, setShowMajorProject] = useState(false);
  const [projectType, setProjectType] = useState('');

  // Fetch course details and modules when component mounts
  useEffect(() => {
    const fetchCourseAndModules = async () => {
      if (!courseId) return;
      try {
        setIsLoading(true);

        // Fetch course details
        const {
          data: courseData,
          error: courseError
        } = await supabase.from('courses').select('*').eq('id', courseId).single();
        if (courseError) {
          console.error("Error fetching course:", courseError);
          toast({
            title: "Error loading course",
            description: courseError.message,
            variant: 'destructive'
          });
          return;
        }
        if (courseData) {
          setCourseTitle(courseData.title);
          setCourseDuration(courseData.duration || "8");
        }

        // Fetch course modules
        const {
          data: modulesData,
          error: modulesError
        } = await supabase.from('modules').select('*').eq('course_id', courseId).order('order_index', {
          ascending: true
        });
        if (modulesError) {
          console.error("Error fetching modules:", modulesError);
          toast({
            title: "Error loading modules",
            description: modulesError.message,
            variant: 'destructive'
          });
          return;
        }

        // If there are modules, let's fetch the lock status for all weeks
        if (modulesData?.length > 0) {
          const lockStatusMap = {};

          // For each module
          for (const module of modulesData) {
            lockStatusMap[module.id] = {};

            // For each week in the module (1-4)
            for (let weekId = 1; weekId <= 4; weekId++) {
              // Get the lock status for this week
              const locked = await isWeekLocked(supabase, module.id, weekId);
              lockStatusMap[module.id][weekId] = locked;
            }
          }
          setWeekLockStatus(lockStatusMap);
        }

        // Transform modules data to match the UI requirements, using the lock status we fetched
        const transformedModules = modulesData?.map(module => ({
          id: module.id,
          courseId: module.course_id,
          title: module.title,
          weeks: [{
            id: 1,
            title: module.week_1 || "Week 1",
            status: weekLockStatus[module.id]?.[1] ? "locked" : "unlocked",
            days: days.map(day => ({
              day,
              content: {},
              status: weekLockStatus[module.id]?.[1] ? "locked" : "unlocked"
            }))
          }, {
            id: 2,
            title: module.week_2 || "Week 2",
            status: weekLockStatus[module.id]?.[2] ? "locked" : "unlocked",
            days: days.map(day => ({
              day,
              content: {},
              status: weekLockStatus[module.id]?.[2] ? "locked" : "unlocked"
            }))
          }, {
            id: 3,
            title: module.week_3 || "Week 3",
            status: weekLockStatus[module.id]?.[3] ? "locked" : "unlocked",
            days: days.map(day => ({
              day,
              content: {},
              status: weekLockStatus[module.id]?.[3] ? "locked" : "unlocked"
            }))
          }, {
            id: 4,
            title: module.week_4 || "Week 4",
            status: weekLockStatus[module.id]?.[4] ? "locked" : "unlocked",
            days: days.map(day => ({
              day,
              content: {},
              status: weekLockStatus[module.id]?.[4] ? "locked" : "unlocked"
            }))
          }],
          minorProject: {
            title: "MINOR PROJECT",
            status: "locked"
          },
          assignments: []
        })) || [];
        setModules(transformedModules);

        // If there are modules, select the first one by default
        if (transformedModules.length > 0 && !selectedModule) {
          setSelectedModule(transformedModules[0].id);

          // Fetch quizzes for this module
          if (transformedModules[0].id) {
            const quizzes = await fetchModuleQuizzes(transformedModules[0].id);
            setModuleQuizzes(prev => ({
              ...prev,
              [transformedModules[0].id]: quizzes
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching course/modules:', error);
        toast({
          title: 'Error loading data',
          description: error.message,
          variant: 'destructive'
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourseAndModules();
  }, [courseId, selectedModule]);

  // Function to handle adding a new module
  const handleAddModule = async moduleTitle => {
    try {
      // Calculate next order index
      const orderIndex = modules.length;

      // Create a new module in the database with default week titles
      const {
        data,
        error
      } = await supabase.from('modules').insert({
        course_id: courseId,
        title: moduleTitle,
        order_index: orderIndex,
        description: `Content for ${moduleTitle}`,
        week_1: "Week 1",
        week_2: "Week 2",
        week_3: "Week 3",
        week_4: "Week 4"
      }).select().single();
      if (error) throw error;

      // Create a new module with the generated unique ID
      const newModule = {
        id: data.id,
        courseId: data.course_id,
        title: data.title,
        weeks: [{
          id: 1,
          title: data.week_1,
          status: "unlocked",
          days: days.map(day => ({
            day,
            content: {},
            status: "unlocked"
          }))
        }, {
          id: 2,
          title: data.week_2,
          status: "locked",
          days: days.map(day => ({
            day,
            content: {},
            status: "locked"
          }))
        }, {
          id: 3,
          title: data.week_3,
          status: "locked",
          days: days.map(day => ({
            day,
            content: {},
            status: "locked"
          }))
        }, {
          id: 4,
          title: data.week_4,
          status: "locked",
          days: days.map(day => ({
            day,
            content: {},
            status: "locked"
          }))
        }],
        minorProject: {
          title: "MINOR PROJECT",
          status: "locked"
        },
        assignments: []
      };

      // Add the new module to the existing modules
      setModules(prevModules => [...prevModules, newModule]);
      setSelectedModule(data.id);
      toast({
        title: "Module created successfully",
        description: `The module "${moduleTitle}" has been added to the course.`
      });
    } catch (error) {
      console.error('Error creating module:', error);
      toast({
        title: 'Error creating module',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  // Function to handle module deletion
  const handleDeleteModule = async (moduleId, e) => {
    e.stopPropagation();
    try {
      // Delete the module from the database
      const {
        error
      } = await supabase.from('modules').delete().eq('id', moduleId);
      if (error) throw error;

      // Delete from local state
      setModules(prevModules => prevModules.filter(module => module.id !== moduleId));

      // If deleted module was selected, reset selection
      if (selectedModule === moduleId) {
        setSelectedModule(null);
        setSelectedWeek(null);
        setSelectedDay(null);
      }
      toast({
        title: "Module deleted successfully",
        description: "The module and all its content has been removed"
      });
    } catch (error) {
      console.error('Error deleting module:', error);
      toast({
        title: 'Error deleting module',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  // Function to handle module selection
  const handleModuleSelect = async moduleId => {
    setSelectedModule(moduleId);
    setSelectedWeek(null);
    setSelectedDay(null);
  };

  // Function to handle week selection
  const handleWeekSelect = weekId => {
    setSelectedWeek(weekId);
    setSelectedDay(null);
  };

  // Function to handle day selection
  const handleDaySelect = day => {
    setSelectedDay(day);
    setShowMinorProject(false);
    setShowMajorProject(false);
  };

  // Function to get the current lock status of a week from the database
  const getWeekLockStatusFromDB = async (moduleId, weekId) => {
    try {
      const isLocked = await isWeekLocked(supabase, moduleId, weekId);

      // Update the local lock status state
      setWeekLockStatus(prev => ({
        ...prev,
        [moduleId]: {
          ...(prev[moduleId] || {}),
          [weekId]: isLocked
        }
      }));
      return isLocked;
    } catch (error) {
      console.error('Error fetching week lock status:', error);
      return false;
    }
  };

  // Function to toggle week lock status
  const toggleWeekStatus = async (moduleId, weekId) => {
    // Get the current module
    const currentModule = modules.find(m => m.id === moduleId);
    if (!currentModule) return;

    // Find the week
    const weekIndex = currentModule.weeks.findIndex(w => w.id === weekId);
    if (weekIndex === -1) return;

    // First get the current lock status from the database to ensure we're working with accurate data
    const currentLockStatus = await getWeekLockStatusFromDB(moduleId, weekId);

    // Determine new status (opposite of current status)
    const newStatus = currentLockStatus ? "unlocked" : "locked";
    const isLocked = newStatus === "locked";

    // Update in local state first for immediate UI feedback
    const updatedModules = modules.map(module => {
      if (module.id === moduleId) {
        return {
          ...module,
          weeks: module.weeks.map(week => {
            if (week.id === weekId) {
              return {
                ...week,
                status: newStatus,
                days: week.days.map(day => ({
                  ...day,
                  status: newStatus,
                  content: {}
                }))
              };
            }
            return week;
          })
        };
      }
      return module;
    });
    setModules(updatedModules);

    // Update local lock status state
    setWeekLockStatus(prev => ({
      ...prev,
      [moduleId]: {
        ...(prev[moduleId] || {}),
        [weekId]: isLocked
      }
    }));
    try {
      // Use the utility function to update all lessons for this module and week
      const result = await updateWeekLockStatus(supabase, moduleId, weekId, isLocked);
      if (!result.success) {
        throw new Error(result.error?.message || "Failed to update week lock status");
      }
      toast({
        title: "Week status updated",
        description: `Week ${weekId} has been ${newStatus}`
      });

      // Refresh the actual lock status from the database to ensure UI is in sync
      await getWeekLockStatusFromDB(moduleId, weekId);
    } catch (error) {
      console.error('Error updating week status:', error);

      // Revert UI state on error by fetching the current status from the database
      const actualLockStatus = await getWeekLockStatusFromDB(moduleId, weekId);

      // Update modules to reflect the actual database state
      const revertedModules = modules.map(module => {
        if (module.id === moduleId) {
          return {
            ...module,
            weeks: module.weeks.map(week => {
              if (week.id === weekId) {
                const actualStatus = actualLockStatus ? "locked" : "unlocked";
                return {
                  ...week,
                  status: actualStatus,
                  days: week.days.map(day => ({
                    ...day,
                    status: actualStatus,
                    content: {}
                  }))
                };
              }
              return week;
            })
          };
        }
        return module;
      });
      setModules(revertedModules);
      toast({
        title: 'Error updating week status',
        description: error.message || "Failed to update lock status",
        variant: 'destructive'
      });
    }
  };

  // Function to toggle quiz lock status for a specific day
  const toggleQuizLockStatus = async (moduleId: string, weekId: number, day: string) => {
    try {
      // First find the lesson for this day
      const {
        data: lessonData,
        error: lessonError
      } = await supabase.from('lessons').select('*').eq('module_id', moduleId).eq('week_id', weekId.toString()).ilike('title', `%${day}%`).single();
      if (lessonError) {
        console.error('Error finding lesson:', lessonError);
        toast({
          title: 'Error finding lesson',
          description: `Could not find lesson for ${day}`,
          variant: 'destructive'
        });
        return;
      }
      if (!lessonData) {
        toast({
          title: 'Lesson not found',
          description: `No lesson found for ${day}`,
          variant: 'destructive'
        });
        return;
      }

      // Check if is_quiz_locked column exists
      const columnExists = await checkColumnExists('lessons', 'is_quiz_locked');
      let newLockStatus = false;
      let currentLockStatus = false;
      if (columnExists && 'is_quiz_locked' in lessonData) {
        // Column exists and lesson has the property
        // TypeScript doesn't know about this property since it's not in the type definition
        // Use an explicit cast or access with bracket notation 
        const isQuizLocked = (lessonData as any).is_quiz_locked;
        currentLockStatus = !!isQuizLocked;
        newLockStatus = !currentLockStatus;

        // Update in the database
        // We'll use a "safe update" approach by creating a dynamic object
        const updateData: Record<string, any> = {};
        updateData.is_quiz_locked = newLockStatus;
        const {
          error: updateError
        } = await supabase.from('lessons').update(updateData).eq('id', lessonData.id);
        if (updateError) {
          throw updateError;
        }
      } else {
        // Alternative approach: store lock status in quiz_questions
        // Fetch a question to check current status
        const {
          data: questionData,
          error: questionError
        } = await supabase.from('quiz_questions').select('is_quiz_locked').eq('lesson_id', lessonData.id).limit(1);
        if (!questionError && questionData && questionData.length > 0) {
          currentLockStatus = !!questionData[0].is_quiz_locked;
          newLockStatus = !currentLockStatus;
        }

        // Update all questions for this lesson
        const {
          error: updateError
        } = await supabase.from('quiz_questions').update({
          is_quiz_locked: newLockStatus
        }).eq('lesson_id', lessonData.id);
        if (updateError) {
          throw updateError;
        }
      }

      // Update the local state
      setQuizLockStatus(prev => ({
        ...prev,
        [moduleId]: {
          ...(prev[moduleId] || {}),
          [weekId]: {
            ...(prev[moduleId]?.[weekId] || {}),
            [day]: newLockStatus
          }
        }
      }));
      toast({
        title: 'Quiz status updated',
        description: `Quiz for ${day} has been ${newLockStatus ? 'locked' : 'unlocked'}`
      });
    } catch (error: any) {
      console.error('Error updating quiz lock status:', error);
      toast({
        title: 'Error updating quiz status',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  // Function to fetch quiz lock status for all days in a week
  const fetchQuizLockStatus = async (moduleId: string, weekId: number) => {
    try {
      // Fetch all lessons for this module and week
      const {
        data: lessonsData,
        error: lessonsError
      } = await supabase.from('lessons').select('*').eq('module_id', moduleId).eq('week_id', weekId.toString());
      if (lessonsError) {
        console.error('Error fetching lessons:', lessonsError);
        return;
      }

      // Map the quiz lock status by day
      const dayLockStatus: Record<string, boolean> = {};

      // For each lesson, check if it corresponds to a day
      lessonsData?.forEach(lesson => {
        days.forEach(day => {
          if (lesson.title.includes(day)) {
            // Access with bracket notation to avoid TypeScript error
            dayLockStatus[day] = (lesson as any).is_quiz_locked || false;
          }
        });
      });

      // Update the local state
      setQuizLockStatus(prev => ({
        ...prev,
        [moduleId]: {
          ...(prev[moduleId] || {}),
          [weekId]: dayLockStatus
        }
      }));
    } catch (error) {
      console.error('Error fetching quiz lock status:', error);
    }
  };

  // Function to toggle minor project lock status
  const toggleMinorProjectStatus = async moduleId => {
    try {
      const currentModule = modules.find(m => m.id === moduleId);
      if (!currentModule) return;
      const currentStatus = currentModule.minorProject.status;
      const newStatus = currentStatus === "locked" ? "unlocked" : "locked";

      // Update in local state first for immediate UI feedback
      const updatedModules = modules.map(module => {
        if (module.id === moduleId) {
          return {
            ...module,
            minorProject: {
              ...module.minorProject,
              status: newStatus
            }
          };
        }
        return module;
      });
      setModules(updatedModules);

      // Update minor projects in the database
      const {
        error
      } = await supabase.from('minor_projects').update({
        is_locked: newStatus === "locked"
      }).eq('module_id', moduleId);
      if (error) throw error;
      toast({
        title: "Minor Project status updated",
        description: `Minor Project has been ${newStatus}`
      });
    } catch (error) {
      console.error('Error updating minor project status:', error);
      toast({
        title: 'Error updating minor project status',
        description: error.message || "Failed to update lock status",
        variant: 'destructive'
      });
    }
  };

  // Function to toggle major project lock status
  const toggleMajorProjectStatus = async moduleId => {
    try {
      const currentModule = modules.find(m => m.id === moduleId);
      if (!currentModule) return;
      const currentStatus = currentModule.majorProject?.status;
      const newStatus = currentStatus === "locked" ? "unlocked" : "locked";

      // Update in local state first for immediate UI feedback
      const updatedModules = modules.map(module => {
        if (module.id === moduleId) {
          return {
            ...module,
            majorProject: {
              ...module.majorProject,
              status: newStatus
            }
          };
        }
        return module;
      });
      setModules(updatedModules);

      // Update major projects in the database
      const {
        error
      } = await supabase.from('major_projects').update({
        is_locked: newStatus === "locked"
      }).eq('module_id', moduleId);
      if (error) throw error;
      toast({
        title: "Major Project status updated",
        description: `Major Project has been ${newStatus}`
      });
    } catch (error) {
      console.error('Error updating major project status:', error);
      toast({
        title: 'Error updating major project status',
        description: error.message || "Failed to update lock status",
        variant: 'destructive'
      });
    }
  };

  // Function to go back to course list
  const handleBackToCourses = () => {
    navigate('/admin/courses');
  };

  // Function to handle week title update
  const handleWeekTitleUpdate = async (moduleId, weekId, newTitle) => {
    try {
      // Get the column name for the week
      const weekColumnName = `week_${weekId}`;

      // Update the week title in the database
      const {
        error
      } = await supabase.from('modules').update({
        [weekColumnName]: newTitle
      }).eq('id', moduleId);
      if (error) throw error;

      // Update the local state
      const updatedModules = modules.map(module => {
        if (module.id === moduleId) {
          return {
            ...module,
            weeks: module.weeks.map(week => {
              if (week.id === weekId) {
                return {
                  ...week,
                  title: newTitle
                };
              }
              return week;
            })
          };
        }
        return module;
      });
      setModules(updatedModules);
      toast({
        title: "Week title updated",
        description: `Week ${weekId} has been renamed to "${newTitle}"`
      });
    } catch (error) {
      console.error('Error updating week title:', error);
      toast({
        title: 'Error updating week title',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  // Function to handle showing the minor project content
  const handleMinorProjectClick = () => {
    setSelectedDay(null);
    setShowMinorProject(true);
    setShowMajorProject(false);
    setProjectType('minor');
  };

  // Function to handle showing the major project content
  const handleMajorProjectClick = () => {
    setSelectedDay(null);
    setShowMinorProject(false);
    setShowMajorProject(true);
    setProjectType('major');
  };

  // When a week is selected, fetch the quiz lock status for each day
  useEffect(() => {
    if (selectedModule && selectedWeek) {
      fetchQuizLockStatus(selectedModule, selectedWeek);
    }
  }, [selectedModule, selectedWeek]);
  const currentModule = modules.find(m => m.id === selectedModule) || {};
  const currentWeek = currentModule?.weeks?.find(w => w.id === selectedWeek) || {};
  const currentModuleQuizzes = moduleQuizzes[selectedModule] || [];

  // Function to navigate to quiz edit
  const handleQuizClick = lessonId => {
    // Store current module and week selection in session storage
    sessionStorage.setItem('currentModuleId', selectedModule);
    sessionStorage.setItem('currentWeekId', selectedWeek);

    // Set the day to match the quiz's day
    if (lessonId) {
      setSelectedDay('Quiz');
    }
  };
  return <AdminLayout>
      <div className="p-6">
        <header className="mb-8">
          {selectedDay ? <div className="flex items-center gap-2 mb-4">
              <Button variant="ghost" size="sm" onClick={() => setSelectedDay(null)} className="p-0 h-8 w-8">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold">
                {courseTitle} - {currentModule.title} - {currentWeek.title} - {selectedDay}
              </h1>
            </div> : showMinorProject || showMajorProject ? <div className="flex items-center gap-2 mb-4">
              <Button variant="ghost" size="sm" onClick={() => {
            setShowMinorProject(false);
            setShowMajorProject(false);
          }} className="p-0 h-8 w-8">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-2xl font-bold">
                {courseTitle} - {currentModule.title} - {showMinorProject ? 'Minor Project' : 'Major Project'}
              </h1>
            </div> : <>
              <div className="flex items-center gap-2 mb-4">
                <Button variant="ghost" size="sm" onClick={handleBackToCourses} className="p-0 h-8 w-8">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-2xl font-bold">{courseTitle || "Course Details"}</h1>
              </div>
              {courseId && <div className="flex items-center text-sm text-gray-500">
                  <span className="mr-4">Course ID: {courseId}</span>
                  {courseDuration && <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{courseDuration} weeks</span>
                    </div>}
                </div>}
            </>}
        </header>
        
        {isLoading ? <div className="flex justify-center py-8">
            <p className="text-gray-500">Loading course content...</p>
          </div> : <>
            {courseId ? <>
                {selectedDay ? <DayContent day={selectedDay} moduleId={currentModule.id} weekId={currentWeek.id} /> : showMinorProject ? <ProjectContent moduleId={currentModule.id} courseId={courseId} projectType="minor" isLocked={currentModule.minorProject?.status === "locked"} weekId={selectedWeek} /> : showMajorProject ? <ProjectContent moduleId={currentModule.id} courseId={courseId} projectType="major" isLocked={currentModule.majorProject?.status === "locked"} /> : <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Modules section */}
                    <Card className="p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold uppercase">Modules</h2>
                      </div>

                      <div className="space-y-4">
                        <Accordion type="single" collapsible className="space-y-4" defaultValue={selectedModule ? `module-${selectedModule}` : null}>
                          {modules.map(module => <AccordionItem key={`module-${module.id}`} value={`module-${module.id}`} className="border-0">
                              <div className={`${selectedModule === module.id ? 'bg-purple-200' : 'bg-purple-100'} rounded-lg`}>
                                <div className="flex justify-between items-center p-4">
                                  <AccordionTrigger onClick={() => handleModuleSelect(module.id)} className="hover:no-underline p-0 m-0">
                                    <h3 className="font-medium">{module.title}</h3>
                                  </AccordionTrigger>
                                  <Button variant="ghost" size="icon" className="text-red-500" onClick={e => handleDeleteModule(module.id, e)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                                
                                <AccordionContent>
                                  <div className="space-y-2 pt-2 px-2">
                                    {module.weeks?.map(week => <div key={week.id} className={`flex justify-between items-center p-3 ${selectedWeek === week.id ? 'bg-purple-200' : 'bg-white'} rounded-lg cursor-pointer`} onClick={() => handleWeekSelect(week.id)}>
                                        <div className="flex items-center">
                                          {week.status === "locked" ? <Lock className="h-4 w-4 mr-2 text-red-500" /> : <Unlock className="h-4 w-4 mr-2 text-green-500" />}
                                          <span>{week.title}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Button variant="ghost" size="icon" className={week.status === "locked" ? "text-red-500" : "text-green-500"} onClick={e => {
                                e.stopPropagation();
                                toggleWeekStatus(module.id, week.id);
                              }}>
                                            {week.status === "locked" ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                          </Button>
                                          <Edit className="h-4 w-4 text-gray-500 cursor-pointer" onClick={e => {
                                e.stopPropagation();
                                const newTitle = prompt("Enter new week title:", week.title);
                                if (newTitle && newTitle.trim() !== week.title) {
                                  handleWeekTitleUpdate(module.id, week.id, newTitle.trim());
                                }
                              }} />
                                        </div>
                                      </div>)}
                                    
                                    {/* Minor Project Section */}
                                    

                                    {/* Major Project Section */}
                                    <div className="flex justify-between items-center p-3 bg-blue-100 rounded-lg cursor-pointer" onClick={handleMajorProjectClick}>
                                      <div className="flex items-center">
                                        <FileText className="h-4 w-4 mr-2 text-blue-700" />
                                        <span className="font-medium text-blue-800">MAJOR PROJECT</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="icon" className={module.majorProject?.status === "locked" ? "text-red-500" : "text-green-500"} onClick={e => {
                                e.stopPropagation();
                                toggleMajorProjectStatus(module.id);
                              }}>
                                          {module.majorProject?.status === "locked" ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                        </Button>
                                        <Edit className="h-4 w-4 text-gray-500" />
                                      </div>
                                    </div>
                                  </div>
                                </AccordionContent>
                              </div>
                            </AccordionItem>)}

                          {/* Add module button */}
                          <div className="border-2 border-dashed border-purple-200 rounded-lg flex items-center justify-center p-4 cursor-pointer hover:bg-purple-50" onClick={() => setShowAddModule(true)}>
                            <div className="flex items-center">
                              <Plus className="h-4 w-4 text-purple-500 mr-2" />
                              <span className="text-purple-500">Add New Module</span>
                            </div>
                          </div>
                        </Accordion>
                      </div>
                    </Card>

                    {/* Week content section - shown when a week is selected */}
                    {selectedWeek && <Card className="lg:col-span-2 p-6">
                        <div className="flex justify-between items-center mb-6">
                          <h2 className="text-xl font-bold uppercase">
                            {currentModule.title} - {currentWeek.title}
                          </h2>
                          <div className="flex items-center gap-2">
                            <Button variant={currentWeek.status === "locked" ? "destructive" : "outline"} size="sm" onClick={() => toggleWeekStatus(currentModule.id, currentWeek.id)}>
                              {currentWeek.status === "locked" ? <>
                                  <Unlock className="h-4 w-4 mr-2" />
                                  Unlock Week
                                </> : <>
                                  <Lock className="h-4 w-4 mr-2" />
                                  Lock Week
                                </>}
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {days.map(day => <div key={day} className={`p-4 ${selectedDay === day ? 'bg-purple-500 text-white' : 'bg-gray-100 hover:bg-purple-200 hover:text-black transition-colors'} rounded-lg cursor-pointer`} onClick={() => handleDaySelect(day)}>
                              <div className="flex justify-between items-center">
                                <span>{day}</span>
                                <div className="flex items-center space-x-2">
                                  {currentWeek.status === "locked" ? <Lock className="h-4 w-4 text-gray-400" /> : <div className="flex items-center gap-2"></div>}
                                </div>
                              </div>
                            </div>)}
                          
                          {/* Minor Project after Saturday */}
                          <div className={`p-4 mt-6 ${showMinorProject ? 'bg-purple-500 text-white' : 'bg-yellow-100 hover:bg-yellow-200 transition-colors'} rounded-lg cursor-pointer border-l-4 border-amber-500`} onClick={handleMinorProjectClick}>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                <span className="font-medium">Minor Project</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                {currentWeek.status === "locked" ? <Lock className="h-4 w-4 text-gray-500" /> : <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" className={currentModule.minorProject?.status === "locked" ? "text-red-500" : "text-green-500"} onClick={e => {
                          e.stopPropagation();
                          toggleMinorProjectStatus(currentModule.id);
                        }}>
                                      {currentModule.minorProject?.status === "locked" ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                                    </Button>
                                  </div>}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>}

                    {/* Empty state - shown when no week is selected */}
                    {!selectedWeek && modules.length > 0 && selectedModule && !showMinorProject && !showMajorProject && <Card className="lg:col-span-2 p-6 flex flex-col items-center justify-center">
                        <div className="text-center max-w-md">
                          <CalendarCheck className="h-16 w-16 text-purple-300 mx-auto mb-4" />
                          <h3 className="text-xl font-medium mb-2">Select a Week</h3>
                          <p className="text-gray-500 mb-6">
                            Choose a week from the module to view and manage its content. Each week contains 6 days (Monday to Saturday).
                          </p>
                          <Button className="bg-purple-500 hover:bg-purple-600" onClick={() => handleWeekSelect(currentModule.weeks?.[0]?.id)}>
                            View First Week
                          </Button>
                        </div>
                      </Card>}

                    {/* Empty state - shown when no modules exist */}
                    {modules.length === 0 && <Card className="lg:col-span-2 p-6 flex flex-col items-center justify-center">
                        <div className="text-center max-w-md">
                          <Calendar className="h-16 w-16 text-purple-300 mx-auto mb-4" />
                          <h3 className="text-xl font-medium mb-2">No Modules Found</h3>
                          <p className="text-gray-500 mb-6">
                            This course doesn't have any modules yet. Start by creating your first module.
                          </p>
                          <Button className="bg-purple-500 hover:bg-purple-600" onClick={() => setShowAddModule(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create First Module
                          </Button>
                        </div>
                      </Card>}
                  </div>}
              </> : <Alert variant="destructive">
                <AlertDescription>
                  Course ID not found. Please go back to the courses page and select a valid course.
                </AlertDescription>
              </Alert>}
          </>}

        <AddModuleDialog open={showAddModule} onOpenChange={setShowAddModule} courseTitle={courseTitle} courseId={courseId} onAddModule={handleAddModule} />
      </div>
    </AdminLayout>;
};
export default AdminModules;