import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { FilePlus, Save } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { DatePicker } from '@/components/ui/date-picker';
import FileUpload from '@/components/common/FileUpload';
import ProjectDocumentsList from './ProjectDocumentsList';

// Props interface
interface ProjectContentProps {
  moduleId: string;
  isMinorProject?: boolean;
  projectId?: string | null;
  initialIsLocked?: boolean;
  weekId?: number;
  courseId?: string;
  projectType?: 'minor' | 'major';
  isLocked?: boolean;
}

// Define project document interface with concrete types
interface ProjectDocument {
  title: string;
  description: string | null;
  videoUrl: string | null;
  attachmentUrl: string | null;
  isLocked: boolean;
  deadline: Date | null;
}

const ProjectContent = ({
  moduleId,
  isMinorProject = false,
  projectId = null,
  initialIsLocked = false,
  weekId,
  courseId,
  projectType,
  isLocked = false
}: ProjectContentProps) => {
  // Use explicit primitive types for all state variables
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [youtubeId, setYoutubeId] = useState<string>('');
  const [deadline, setDeadline] = useState<Date | undefined>(undefined);
  
  // Use initialIsLocked or isLocked (for backward compatibility)
  const [isProjectLocked, setIsProjectLocked] = useState<boolean>(initialIsLocked || isLocked);
  
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [document, setDocument] = useState<ProjectDocument | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  
  // Determine if this is a minor project based on props
  const isMinor = projectType === 'minor' || isMinorProject;
  
  // Table name based on project type
  const tableName = isMinor ? 'minor_project_documents' : 'major_project_documents';
  
  // Correct bucket names (without spaces, using hyphens)
  const bucketName = isMinor ? 'minor-project-documents' : 'major-project-documents';
  
  useEffect(() => {
    if (projectId) {
      fetchProjectDocument();
    } else {
      setIsLoading(false);
    }
  }, [projectId, tableName]);
  
  const fetchProjectDocument = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', projectId)
        .single();
      
      if (error) throw error;
      
      if (data) {
        // Set state from fetched data
        setTitle(data.title || '');
        setDescription(data.description || '');
        setYoutubeId((data.video_url || '').replace('https://www.youtube.com/watch?v=', ''));
        setIsProjectLocked(data.is_locked);
        setDeadline(data.deadline ? new Date(data.deadline) : undefined);
        
        // Also store the complete document for reference
        setDocument({
          title: data.title || '',
          description: data.description || null,
          videoUrl: data.video_url || null,
          attachmentUrl: data.attachment_url || null,
          isLocked: data.is_locked,
          deadline: data.deadline ? new Date(data.deadline) : null
        });
      }
    } catch (error) {
      console.error('Error fetching project document:', error);
      toast({
        title: 'Error',
        description: 'Failed to load project document',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const uploadFileToStorage = async (file: File): Promise<string> => {
    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Create a unique file name to avoid conflicts
      const timestamp = Date.now();
      const fileName = `${timestamp}-${file.name}`;
      const path = `${moduleId}/${fileName}`;
      
      console.log(`Uploading ${isMinor ? 'minor' : 'major'} project file to bucket: "${bucketName}"`);
      console.log(`Upload path: ${path}`);
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);
      
      // Upload the file to the correct bucket
      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true
        });
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (error) {
        console.error(`Storage upload error to "${bucketName}":`, error);
        throw error;
      }
      
      console.log(`File uploaded successfully to "${bucketName}":`, data);
      
      // Get the public URL of the uploaded file
      const { data: urlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(path);
      
      if (urlData?.publicUrl) {
        console.log(`File public URL from "${bucketName}":`, urlData.publicUrl);
        return urlData.publicUrl;
      } else {
        throw new Error('Failed to get public URL');
      }
      
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };
  
  const handleSave = async () => {
    if (!title) {
      toast({
        title: 'Missing Information',
        description: 'Please provide a title for the project',
        variant: 'destructive',
      });
      return;
    }
    
    if (!deadline) {
      toast({
        title: 'Missing Information',
        description: 'Please set a deadline for the project',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsSaving(true);
      
      // Upload file first if one is selected and get the URL
      let attachmentUrl = document?.attachmentUrl || null;
      if (selectedFile) {
        attachmentUrl = await uploadFileToStorage(selectedFile);
        
        toast({
          title: 'File Uploaded',
          description: 'File uploaded successfully and will be saved with the document.',
        });
      }
      
      // Prepare video URL if YouTube ID is provided
      const videoUrl = youtubeId ? `https://www.youtube.com/watch?v=${youtubeId}` : null;
      
      // Prepare the data for insert/update
      const projectData = {
        title,
        description,
        video_url: videoUrl,
        attachment_url: attachmentUrl,
        is_locked: isProjectLocked,
        module_id: moduleId,
        deadline: deadline.toISOString(),
      };
      
      // Add week_id for minor projects
      if (isMinor && weekId) {
        projectData['week_id'] = weekId.toString();
      }
      
      let result;
      
      if (projectId) {
        // Update existing document
        result = await supabase
          .from(tableName)
          .update(projectData)
          .eq('id', projectId)
          .select();
      } else {
        // Insert new document
        result = await supabase
          .from(tableName)
          .insert(projectData)
          .select();
      }
      
      if (result.error) throw result.error;
      
      // Clear selected file after successful save
      setSelectedFile(null);
      
      toast({
        title: 'Success',
        description: `Project ${projectId ? 'updated' : 'created'} successfully`,
      });
      
      // Update document state with new data
      if (result.data && result.data[0]) {
        setDocument({
          title: result.data[0].title,
          description: result.data[0].description,
          videoUrl: result.data[0].video_url,
          attachmentUrl: result.data[0].attachment_url,
          isLocked: result.data[0].is_locked,
          deadline: result.data[0].deadline ? new Date(result.data[0].deadline) : null
        });
      }
      
    } catch (error) {
      console.error('Error saving project:', error);
      toast({
        title: 'Error',
        description: 'Failed to save project document',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };
  
  const handleFileRemove = () => {
    setSelectedFile(null);
  };
  
  return (
    <div className="space-y-6">
      <Card className="border-indigo-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium flex items-center">
            <FilePlus className="h-5 w-5 mr-2 text-indigo-600" />
            {isMinor ? 'Minor Project' : 'Major Project'} Document
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="py-8 text-center text-gray-500">Loading project document...</div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter document title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description || ''}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter document description"
                  rows={4}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="deadline">Project Deadline</Label>
                <DatePicker
                  date={deadline}
                  setDate={setDeadline}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="youtube">YouTube Video ID</Label>
                <Input
                  id="youtube"
                  value={youtubeId}
                  onChange={(e) => setYoutubeId(e.target.value)}
                  placeholder="e.g. dQw4w9WgXcQ"
                />
                {youtubeId && (
                  <div className="mt-2 border rounded-md overflow-hidden">
                    <AspectRatio ratio={16 / 9}>
                      <iframe
                        src={`https://www.youtube.com/embed/${youtubeId}`}
                        title="YouTube video"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    </AspectRatio>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="attachment">Project Attachment</Label>
                <FileUpload
                  onFileSelect={handleFileSelect}
                  onFileRemove={handleFileRemove}
                  selectedFile={selectedFile}
                  isUploading={isUploading}
                  progress={uploadProgress}
                  label="Upload Project File"
                  className="w-full"
                />
                {document?.attachmentUrl && !selectedFile && (
                  <div className="text-xs text-blue-600 mt-1">
                    <a href={document.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center">
                      <span>View current attachment</span>
                    </a>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="locked"
                  checked={isProjectLocked}
                  onCheckedChange={setIsProjectLocked}
                />
                <Label htmlFor="locked">Lock this document (requires unlock by admin)</Label>
              </div>
              
              <Button 
                className="w-full mt-4"
                onClick={handleSave}
                disabled={isSaving || !title || !deadline || isUploading}
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : isUploading ? 'Uploading...' : 'Save Document'}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Display previously uploaded documents */}
      <ProjectDocumentsList 
        moduleId={moduleId}
        projectType={isMinor ? 'minor' : 'major'}
        weekId={weekId?.toString()}
      />
    </div>
  );
};

export default ProjectContent;
