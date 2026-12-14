import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Save, File, Trash2, ExternalLink, Download } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { fetchResources, uploadResource, deleteResource, downloadResource, Resource } from '@/utils/resourceUtils';

interface ResourceManagerProps {
  lessonId: string;
  onSave?: () => void;
  isSubmitting?: boolean;
  readOnly?: boolean;
}

const ResourceManager = ({ 
  lessonId, 
  onSave, 
  isSubmitting = false, 
  readOnly = false 
}: ResourceManagerProps) => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [resourceName, setResourceName] = useState('');
  const [resourceFile, setResourceFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadResources = async () => {
      if (!lessonId) {
        setLoadError("No lesson ID provided");
        return;
      }
      
      setIsLoading(true);
      setLoadError(null);
      try {
        console.log(`Loading resources for lesson ${lessonId}`);
        const fetchedResources = await fetchResources(lessonId);
        setResources(fetchedResources);
      } catch (error) {
        console.error('Error fetching resources:', error);
        setLoadError("Failed to load resources. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    
    if (lessonId) {
      loadResources();
    }
  }, [lessonId]);

  const handleResourceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResourceFile(file);
      if (!resourceName) {
        setResourceName(file.name);
      }
    }
  };

  const handleAddResource = async () => {
    if (!resourceName || !resourceFile) {
      toast({
        title: "Resource information required",
        description: "Please provide a name and file for the resource",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsUploading(true);
      console.log(`Adding resource for lesson ${lessonId}`);
      const newResource = await uploadResource(lessonId, resourceName, resourceFile);
      
      if (newResource) {
        setResources([...resources, newResource]);
        setResourceName('');
        setResourceFile(null);
        
        // Reset the file input
        const fileInput = document.getElementById('resourceFile') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        toast({
          title: "Resource added",
          description: "Resource uploaded successfully",
        });
      }
    } catch (error) {
      console.error('Error adding resource:', error);
      toast({
        title: 'Error adding resource',
        description: 'Failed to upload resource. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteResource = async (resourceId: string, url?: string) => {
    try {
      const success = await deleteResource(resourceId, url);
      
      if (success) {
        setResources(resources.filter(r => r.id !== resourceId));
        toast({
          title: "Resource deleted",
          description: "Resource removed successfully",
        });
      }
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast({
        title: 'Error deleting resource',
        description: 'Failed to delete resource',
        variant: 'destructive',
      });
    }
  };

  const handleDownload = (url: string | undefined, fileName: string) => {
    if (!url) {
      toast({
        title: 'Download error',
        description: 'Resource URL not available',
        variant: 'destructive',
      });
      return;
    }
    
    downloadResource(url, fileName);
  };

  if (!lessonId) {
    return (
      <Card className="p-6 border-t-4 border-indigo-500">
        <div className="text-center text-gray-500">Please select a lesson first.</div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="p-6 border-t-4 border-indigo-500">
        <div className="text-center p-6">Loading resources...</div>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card className="p-6 border-t-4 border-red-500">
        <div className="text-center text-red-500 p-6">{loadError}</div>
        <Button 
          onClick={() => window.location.reload()}
          className="w-full mt-2"
        >
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 border-t-4 border-indigo-500 shadow-lg">
      <h3 className="font-medium text-lg mb-4 text-indigo-800">Lesson Resources:</h3>
      
      <div className="space-y-4">
        {resources.length > 0 ? (
          <div className="space-y-3 mb-4">
            {resources.map((resource) => (
              <div key={resource.id} className="bg-indigo-50 p-4 rounded-md shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center mb-3">
                  <File className="h-5 w-5 text-indigo-600 mr-2" />
                  <h4 className="font-medium text-indigo-900">{resource.name}</h4>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500">{resource.size}</span>
                  <div className="flex gap-2">
                    {resource.url && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-indigo-600 text-xs hover:text-indigo-800 hover:bg-indigo-100"
                          onClick={() => handleDownload(resource.url, resource.name)}
                        >
                          <Download className="h-3 w-3 mr-1" /> Download
                        </Button>
                        <a 
                          href={resource.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-indigo-600 text-xs hover:underline hover:text-indigo-800 flex items-center gap-1"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      </>
                    )}
                    {!readOnly && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-red-500 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleDeleteResource(resource.id, resource.url)}
                      >
                        <Trash2 className="h-3 w-3 mr-1" /> Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-6 bg-indigo-50/50 rounded-lg">
            No resources available for this lesson.
          </div>
        )}
        
        {!readOnly && (
          <>
            <div className="border-2 border-dashed border-indigo-300 p-4 rounded-md bg-indigo-50/30 hover:bg-indigo-50/80 transition-colors duration-200">
              <div className="space-y-3 mb-4">
                <Label htmlFor="resourceName" className="text-indigo-800">Resource Name</Label>
                <Input
                  id="resourceName"
                  placeholder="e.g. Exercise Sheet 1"
                  value={resourceName}
                  onChange={(e) => setResourceName(e.target.value)}
                  className="border-indigo-200 focus-visible:ring-indigo-500"
                />
                
                <Label htmlFor="resourceFile" className="text-indigo-800">Resource File</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="resourceFile"
                    type="file"
                    onChange={handleResourceFileChange}
                    className="flex-1 border-indigo-200 focus-visible:ring-indigo-500"
                  />
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={handleAddResource}
                    disabled={!resourceName || !resourceFile || isUploading || isSubmitting}
                    className="bg-indigo-100 hover:bg-indigo-200 text-indigo-800"
                  >
                    {isUploading ? 'Uploading...' : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
            
            {onSave && (
              <div className="flex justify-end">
                <Button 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  onClick={onSave}
                  disabled={isSubmitting || isUploading}
                >
                  <Save className="h-4 w-4 mr-2" /> 
                  {isSubmitting ? "Saving..." : "Save Resources"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
};

export default ResourceManager;
