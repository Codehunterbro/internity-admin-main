
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, Video, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { getLesson } from '@/utils/databaseUtils';
import YouTubeVideoUpload from './YouTubeVideoUpload';

interface LectureTabProps {
  lessonId: string | null;
  lessonDetails: {
    title: string;
    subtitle: string;
    content: string;
    video_type: string;
    video_id: string;
    duration: string;
    resource_name: string;
    resource_url: string;
    is_locked: boolean;
  };
  setLessonDetails: (details: any) => void;
}

const LectureTab = ({
  lessonId,
  lessonDetails,
  setLessonDetails
}: LectureTabProps) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load existing lecture data when component mounts
  useEffect(() => {
    const fetchLectureDetails = async () => {
      if (!lessonId) {
        setIsLoading(false);
        return;
      }
      
      try {
        setIsLoading(true);
        console.log("Fetching lecture details for lesson ID:", lessonId);
        
        const data = await getLesson(lessonId);
        
        if (data) {
          console.log("Fetched lecture details:", data);
          setLessonDetails({
            ...lessonDetails,
            title: data.title || '',
            subtitle: data.subtitle || '',
            video_type: data.video_type || 'youtube',
            video_id: data.video_id || '',
            duration: data.duration || '',
            content: data.content || '',
            is_locked: data.is_locked || false
          });
        }
      } catch (error) {
        console.error('Error loading lecture details:', error);
        toast({
          title: 'Error',
          description: 'Failed to get lecture details',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchLectureDetails();
  }, [lessonId]);

  const handleSave = async () => {
    if (!lessonId) {
      toast({
        title: 'Error',
        description: 'Lesson ID not available',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSaving(true);
      console.log("Saving lecture details for lesson ID:", lessonId);
      console.log("Details to save:", {
        title: lessonDetails.title,
        subtitle: lessonDetails.subtitle,
        video_type: 'youtube',
        video_id: lessonDetails.video_id
      });
      
      // Update the lesson with current details
      const { error } = await supabase
        .from('lessons')
        .update({
          title: lessonDetails.title,
          subtitle: lessonDetails.subtitle,
          video_type: 'youtube',
          video_id: lessonDetails.video_id
        })
        .eq('id', lessonId);
        
      if (error) {
        console.error("Error saving lecture:", error);
        throw error;
      }
      
      toast({
        title: 'Success',
        description: 'Lecture details saved successfully',
      });
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        title: 'Error',
        description: 'Failed to save lesson content',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
          <span className="ml-2 text-gray-600">Loading lecture content...</span>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="p-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="videoTitle">Video Title</Label>
            <Input
              id="videoTitle"
              placeholder="Add Video Title - Ex (Introduction to Data Analytics)"
              value={lessonDetails.title}
              onChange={(e) => setLessonDetails({...lessonDetails, title: e.target.value})}
              className="text-sm"
            />
            <Label htmlFor="videoSubtitle">Video Subtitle</Label>
            <Input
              id="videoSubtitle"
              placeholder="Add Video Sub Title - Ex (Introduction to spreadsheet | Excel/Google Sheet I)"
              value={lessonDetails.subtitle}
              onChange={(e) => setLessonDetails({...lessonDetails, subtitle: e.target.value})}
              className="text-sm"
            />
            <Label htmlFor="videoId">YouTube Video ID</Label>
            <Input
              id="videoId"
              placeholder="e.g. dQw4w9WgXcQ (not the full URL)"
              value={lessonDetails.video_id}
              onChange={(e) => setLessonDetails({...lessonDetails, video_id: e.target.value})}
              className="text-sm"
            />
          </div>
          
          {lessonDetails.video_id && (
            <div className="aspect-video bg-gray-100 rounded-md overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${lessonDetails.video_id}`}
                title={lessonDetails.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            </div>
          )}
          
          {!lessonDetails.video_id && (
            <div className="aspect-video bg-gray-100 flex flex-col items-center justify-center rounded-md">
              <div className="text-center mb-4">
                <Video className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Enter a YouTube video ID above</p>
              </div>
            </div>
          )}

          <div className="flex justify-end mt-4">
            <Button 
              className="bg-purple-500 hover:bg-purple-600"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> 
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" /> 
                  Save Lecture
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* YouTube Video Upload Section */}
      <div className="mt-6">
        <YouTubeVideoUpload 
          lessonId={lessonId}
          onUploadComplete={(videoId) => {
            setLessonDetails({
              ...lessonDetails,
              video_id: videoId,
              video_type: 'youtube'
            });
            toast({
              title: "Video uploaded successfully",
              description: "The lesson has been updated with the new YouTube video",
            });
          }}
        />
      </div>
    </>
  );
};

export default LectureTab;
