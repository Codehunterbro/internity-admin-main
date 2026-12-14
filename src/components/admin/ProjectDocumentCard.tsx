
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { FileText, ExternalLink, Lock, Unlock, Calendar } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ProjectDocument {
  id: string;
  title: string;
  description?: string;
  attachment_url?: string;
  video_url?: string;
  is_locked: boolean;
  created_at: string;
  deadline?: string;
}

interface ProjectDocumentCardProps {
  document: ProjectDocument;
  projectType: 'minor' | 'major';
  onLockToggle?: (documentId: string, isLocked: boolean) => void;
}

const ProjectDocumentCard = ({ document, projectType, onLockToggle }: ProjectDocumentCardProps) => {
  const [isLocked, setIsLocked] = useState(document.is_locked);
  const [isUpdating, setIsUpdating] = useState(false);

  const tableName = projectType === 'minor' ? 'minor_project_documents' : 'major_project_documents';

  const handleLockToggle = async (newLockState: boolean) => {
    try {
      setIsUpdating(true);
      
      const { error } = await supabase
        .from(tableName)
        .update({ is_locked: newLockState })
        .eq('id', document.id);

      if (error) throw error;

      setIsLocked(newLockState);
      
      toast({
        title: 'Success',
        description: `Document ${newLockState ? 'locked' : 'unlocked'} successfully`,
      });

      if (onLockToggle) {
        onLockToggle(document.id, newLockState);
      }
    } catch (error) {
      console.error('Error updating lock status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update document lock status',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="border-indigo-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-medium flex items-center">
            <FileText className="h-5 w-5 mr-2 text-indigo-600" />
            {document.title}
          </CardTitle>
          
          {/* Lock/Unlock toggle in top-right corner */}
          <div className="flex items-center space-x-2">
            {isLocked ? (
              <Lock className="h-4 w-4 text-red-500" />
            ) : (
              <Unlock className="h-4 w-4 text-green-500" />
            )}
            <Switch
              id={`lock-${document.id}`}
              checked={isLocked}
              onCheckedChange={handleLockToggle}
              disabled={isUpdating}
            />
            <Label 
              htmlFor={`lock-${document.id}`} 
              className="text-xs text-gray-600 cursor-pointer"
            >
              {isLocked ? 'Locked' : 'Unlocked'}
            </Label>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {document.description && (
          <p className="text-gray-600 text-sm">{document.description}</p>
        )}
        
        {document.deadline && (
          <div className="flex items-center p-3 bg-yellow-50 rounded-md">
            <Calendar className="h-4 w-4 text-yellow-600 mr-2" />
            <div>
              <span className="text-sm font-medium text-yellow-800">Deadline: </span>
              <span className="text-sm text-yellow-700">
                {new Date(document.deadline).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}
        
        {document.attachment_url && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <div className="flex items-center">
              <FileText className="h-4 w-4 text-blue-500 mr-2" />
              <span className="text-sm font-medium">Document Attachment</span>
            </div>
            <Button size="sm" variant="outline" asChild>
              <a 
                href={document.attachment_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center"
              >
                View <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          </div>
        )}
        
        {document.video_url && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <div className="flex items-center">
              <ExternalLink className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-sm font-medium">Video Resource</span>
            </div>
            <Button size="sm" variant="outline" asChild>
              <a 
                href={document.video_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center"
              >
                Watch <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          </div>
        )}
        
        <div className="text-xs text-gray-500 pt-2 border-t">
          Created: {new Date(document.created_at).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectDocumentCard;
