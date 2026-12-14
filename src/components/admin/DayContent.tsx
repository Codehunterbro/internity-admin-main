import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { BookOpen } from 'lucide-react';
import LectureTab from '@/components/admin/LectureTab';
import QuizTab from '@/components/admin/quiz/QuizTab';
import ResourcesTab from '@/components/admin/ResourcesTab';
import { getDayLesson } from '@/utils/databaseUtils';

type DayContentProps = {
  day: string;
  moduleId: string;
  weekId: number;
}

// Define lesson details interface
interface LessonDetails {
  title: string;
  subtitle: string;
  content: string;
  video_type: string;
  video_id: string;
  duration: string;
  is_locked: boolean;
  resource_name: string;
  resource_url: string;
}

const DayContent: React.FC<DayContentProps> = ({ day, moduleId, weekId }) => {
  const [activeTab, setActiveTab] = useState('lecture');
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [lessonDetails, setLessonDetails] = useState<LessonDetails>({
    title: '',
    subtitle: '',
    content: '',
    video_type: 'youtube',
    video_id: '',
    duration: '',
    is_locked: false,
    resource_name: '',
    resource_url: ''
  });

  // Find lesson for this day, or create if doesn't exist
  useEffect(() => {
    const getLessonId = async () => {
      if (!moduleId || !weekId || !day) {
        console.log("Missing required props:", { moduleId, weekId, day });
        return;
      }
      
      try {
        // Generate a title in the format "Week X - Day: Content"
        const titleFormat = `Week ${weekId} - ${day}`;
        console.log("Looking for lesson with title format:", titleFormat);
        
        // Try to find an existing lesson using our utility function
        const existingLesson = await getDayLesson(moduleId, weekId.toString(), day);
        
        if (existingLesson) {
          // Existing lesson found
          console.log("Found existing lesson:", existingLesson);
          setLessonId(existingLesson.id);
          setLessonDetails({
            title: existingLesson.title || titleFormat,
            subtitle: existingLesson.subtitle || '',
            content: existingLesson.content || '',
            video_type: existingLesson.video_type || 'youtube',
            video_id: existingLesson.video_id || '',
            duration: existingLesson.duration || '',
            is_locked: existingLesson.is_locked || false,
            resource_name: '',  // Initialize with empty strings
            resource_url: ''    // Initialize with empty strings
          });
        } else {
          console.log("No lesson found, creating new one");
          // No existing lesson, create a new one
          const { data: newLesson, error: insertError } = await supabase
            .from('lessons')
            .insert({
              module_id: moduleId,
              week_id: weekId.toString(),
              title: titleFormat,
              type: 'lecture',
              is_locked: false,
              order_index: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(day)
            })
            .select()
            .single();
            
          if (insertError) {
            console.error("Error creating lesson:", insertError);
            throw insertError;
          }
          
          console.log("Created new lesson:", newLesson);
          setLessonId(newLesson.id);
          setLessonDetails({
            title: newLesson.title,
            subtitle: '',
            content: '',
            video_type: 'youtube',
            video_id: '',
            duration: '',
            is_locked: false,
            resource_name: '',
            resource_url: ''
          });
          
          toast({
            title: 'New lesson created',
            description: `Created ${titleFormat} lesson`,
          });
        }
      } catch (error) {
        console.error('Error getting lesson:', error);
        toast({
          title: 'Error',
          description: 'Failed to get lesson details',
          variant: 'destructive',
        });
      }
    };
    
    getLessonId();
  }, [moduleId, weekId, day]);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between py-2">
        <div className="flex items-center">
          <BookOpen className="h-6 w-6 text-indigo-600 mr-2" />
          <h2 className="text-xl font-bold text-gray-900">{day} Content</h2>
        </div>
      </header>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="lecture">Lecture</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>
        
        <TabsContent value="lecture" className="mt-0">
          <LectureTab 
            lessonId={lessonId}
            lessonDetails={lessonDetails} 
            setLessonDetails={setLessonDetails} 
          />
        </TabsContent>
        
        <TabsContent value="quiz" className="mt-0">
          <QuizTab lessonId={lessonId} />
        </TabsContent>
        
        <TabsContent value="resources" className="mt-0">
          <ResourcesTab 
            lessonId={lessonId}
            moduleId={moduleId}
            weekId={weekId.toString()}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DayContent;
