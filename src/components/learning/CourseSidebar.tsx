
import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronDown, CheckCircle, Circle, Lock, PlayCircle, FileText, Book, Calendar, ArrowLeft, PanelLeft, PanelRight } from 'lucide-react';

// Type definitions
export interface Module {
  id: number;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: number;
  title: string;
  type: 'video' | 'reading' | 'quiz';
  duration: string;
  isCompleted: boolean;
  isLocked: boolean;
  items?: LessonItem[];
}

export interface LessonItem {
  id: number;
  title: string;
  type: 'video' | 'reading' | 'quiz';
  status: string;
  duration: string;
}

export interface CourseSidebarProps {
  modules: Module[];
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onModuleClick?: (moduleId: number) => void;
  onLessonClick?: (moduleId: number, lessonId: number) => void;
  onItemClick?: (moduleId: number, lessonId: number, itemId: number) => void;
}

const CourseSidebar = ({ 
  modules, 
  isCollapsed, 
  onToggleCollapse,
  onModuleClick,
  onLessonClick,
  onItemClick
}: CourseSidebarProps) => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const navigate = useNavigate();
  
  const [expandedModules, setExpandedModules] = useState<number[]>(
    // By default, expand all modules
    modules.map(module => module.id)
  );
  
  const [expandedLessons, setExpandedLessons] = useState<number[]>(
    // By default, expand the first lesson that's not locked
    modules[0]?.lessons[0]?.id ? [modules[0].lessons[0].id] : []
  );

  const toggleModule = (moduleId: number, event: React.MouseEvent) => {
    event.preventDefault();
    
    // Call the onModuleClick callback if provided
    if (onModuleClick) {
      onModuleClick(moduleId);
    }
    
    setExpandedModules(prev => 
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const toggleLesson = (moduleId: number, lessonId: number, isLocked: boolean, event: React.MouseEvent) => {
    event.preventDefault();
    
    if (isLocked) return;
    
    // Call the onLessonClick callback if provided
    if (onLessonClick) {
      onLessonClick(moduleId, lessonId);
    }
    
    setExpandedLessons(prev => 
      prev.includes(lessonId)
        ? prev.filter(id => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  const handleItemClick = (moduleId: number, lessonId: number, itemId: number) => {
    // Call the onItemClick callback if provided
    if (onItemClick) {
      onItemClick(moduleId, lessonId, itemId);
    }
    
    // Navigate to the lesson
    navigate(`/learn/course/${moduleId}/lesson/${itemId}`);
  };

  const getLessonItemIcon = (type: 'video' | 'reading' | 'quiz', status: string) => {
    if (status === 'Completed') return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status.includes('completed')) return <Circle className="w-4 h-4 text-yellow-500" />;
    
    switch (type) {
      case 'video':
        return <PlayCircle className="w-4 h-4 text-purple-500" />;
      case 'reading':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'quiz':
        return <Calendar className="w-4 h-4 text-orange-500" />;
      default:
        return <Circle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusClass = (status: string) => {
    if (status === 'Completed') return 'text-green-600';
    if (status.includes('completed')) return 'text-yellow-600';
    if (status === 'Upcoming') return 'text-purple-600';
    return 'text-gray-500';
  };

  return (
    <aside 
      className={`bg-white border-r border-gray-200 h-screen transition-all duration-300 ${
        isCollapsed ? 'w-12' : 'w-80'
      } flex flex-col`}
    >
      {/* Sidebar header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {!isCollapsed && (
          <Link to="/dashboard" className="flex items-center">
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium text-sm">Back to Dashboard</span>
          </Link>
        )}
        <button 
          onClick={onToggleCollapse}
          className="p-1 rounded-md hover:bg-gray-100"
        >
          {isCollapsed ? <PanelRight className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
        </button>
      </div>
      
      {/* Module list */}
      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto">
          {modules.map((module) => (
            <div key={module.id} className="border-b border-gray-100 last:border-none">
              <div 
                className="p-4 flex items-center cursor-pointer hover:bg-gray-50"
                onClick={(e) => toggleModule(module.id, e)}
              >
                <div className="mr-3 flex-shrink-0">
                  {module.id === 1 ? (
                    <div className="w-7 h-7 bg-blue-100 rounded-md flex items-center justify-center">
                      <Book className="w-4 h-4 text-blue-600" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 bg-red-100 rounded-md flex items-center justify-center">
                      <Book className="w-4 h-4 text-red-600" />
                    </div>
                  )}
                </div>
                <span className="text-sm font-bold">{module.title}</span>
                <ChevronDown
                  className={`ml-auto w-5 h-5 text-gray-400 transition-transform ${
                    expandedModules.includes(module.id) ? 'transform rotate-180' : ''
                  }`}
                />
              </div>
              
              {expandedModules.includes(module.id) && (
                <div>
                  {module.lessons.map((lesson) => (
                    <div key={lesson.id}>
                      <div 
                        className={`pl-4 pr-2 py-3 flex items-center cursor-pointer hover:bg-gray-50 ${lesson.isLocked ? 'opacity-60' : ''}`}
                        onClick={(e) => toggleLesson(module.id, lesson.id, lesson.isLocked, e)}
                      >
                        <div className="mr-3 flex-shrink-0">
                          <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-blue-500" />
                          </div>
                        </div>
                        <span 
                          className={`text-sm font-medium ${lesson.isLocked ? 'text-gray-400' : 'text-gray-700'}`}
                        >
                          {lesson.title}
                        </span>
                        {lesson.isLocked && (
                          <Lock className="ml-auto w-4 h-4 text-gray-400" />
                        )}
                        {!lesson.isLocked && lesson.items && lesson.items.length > 0 && (
                          <ChevronDown
                            className={`ml-auto w-5 h-5 text-gray-400 transition-transform ${
                              expandedLessons.includes(lesson.id) ? 'transform rotate-180' : ''
                            }`}
                          />
                        )}
                      </div>
                      
                      {expandedLessons.includes(lesson.id) && lesson.items && lesson.items.length > 0 && !lesson.isLocked && (
                        <div className="pl-12 pr-4 pb-3 space-y-2">
                          {lesson.items.map((item) => (
                            <div
                              key={item.id}
                              className={`flex items-center py-2 px-3 rounded-md text-sm cursor-pointer ${
                                lessonId === item.id.toString()
                                  ? 'bg-gray-100 text-blue-600'
                                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                              }`}
                              onClick={() => handleItemClick(module.id, lesson.id, item.id)}
                            >
                              <div className="mr-3 flex-shrink-0">
                                {getLessonItemIcon(item.type, item.status)}
                              </div>
                              <div className="flex-1">
                                <span className="block text-sm font-medium">{item.title}</span>
                                <span className={`block text-xs ${getStatusClass(item.status)}`}>
                                  {item.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {isCollapsed && (
        <div className="flex-1 overflow-y-auto py-4">
          {modules.map((module, index) => (
            <div 
              key={module.id} 
              className="flex justify-center py-3"
            >
              {module.id === 1 ? (
                <div className="w-7 h-7 bg-blue-100 rounded-md flex items-center justify-center">
                  <Book className="w-4 h-4 text-blue-600" />
                </div>
              ) : (
                <div className="w-7 h-7 bg-red-100 rounded-md flex items-center justify-center">
                  <Book className="w-4 h-4 text-red-600" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};

export default CourseSidebar;
