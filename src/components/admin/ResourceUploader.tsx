
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, File, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { uploadLessonResource } from '@/utils/resourceUtils';
import FileUpload from '@/components/common/FileUpload';

interface ResourceUploaderProps {
  lessonId: string;
  moduleId: string;
  weekId: string;
  onResourceUploaded?: (resourceName: string, resourceUrl: string) => void;
}

const ResourceUploader = ({
  lessonId,
  moduleId,
  weekId,
  onResourceUploaded
}: ResourceUploaderProps) => {
  const [resourceName, setResourceName] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    if (!resourceName) {
      // Use the file name as the resource name if none is provided
      setResourceName(file.name.split('.')[0]);
    }
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
  };

  const handleUploadResource = async () => {
    if (!resourceName || !selectedFile) {
      toast({
        title: "Required Information Missing",
        description: "Please provide a resource name and select a file to upload.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsUploading(true);
      
      // Simulate progress (since Supabase doesn't provide upload progress)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + 10;
          return newProgress < 90 ? newProgress : prev;
        });
      }, 300);
      
      console.log(`Uploading resource for lesson ${lessonId}, module ${moduleId}, week ${weekId}`);
      console.log(`Resource name: ${resourceName}, file: ${selectedFile.name}`);
      
      const resourceUrl = await uploadLessonResource(
        lessonId,
        moduleId,
        weekId,
        resourceName,
        selectedFile
      );
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      toast({
        title: "Upload Successful",
        description: `${resourceName} has been uploaded successfully.`,
      });
      
      if (resourceUrl && onResourceUploaded) {
        onResourceUploaded(resourceName, resourceUrl);
      }
      
      // Reset form
      setResourceName('');
      setSelectedFile(null);
      setUploadProgress(0);
      
    } catch (error) {
      console.error('Error uploading resource:', error);
      toast({
        title: 'Upload Failed',
        description: 'There was an error uploading your resource. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-medium">Add Resource</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="resourceName">Resource Name</Label>
          <Input
            id="resourceName"
            placeholder="Enter a name for this resource"
            value={resourceName}
            onChange={(e) => setResourceName(e.target.value)}
            className="mt-1.5"
            disabled={isUploading}
          />
        </div>
        
        <div>
          <Label>Resource File</Label>
          <div className="mt-1.5">
            <FileUpload 
              onFileSelect={handleFileSelect} 
              onFileRemove={handleFileRemove}
              selectedFile={selectedFile}
              isUploading={isUploading}
              progress={uploadProgress}
              label="Upload Resource File"
            />
          </div>
        </div>
        
        <Button
          onClick={handleUploadResource}
          disabled={!resourceName || !selectedFile || isUploading}
          className="w-full mt-2"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />
              Add Resource
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default ResourceUploader;
