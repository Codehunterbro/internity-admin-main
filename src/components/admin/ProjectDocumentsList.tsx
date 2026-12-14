
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, FolderOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import ProjectDocumentCard from './ProjectDocumentCard';

interface ProjectDocument {
  id: string;
  title: string;
  description: string | null;
  attachment_url: string | null;
  video_url: string | null;
  is_locked: boolean;
  created_at: string;
  module_id: string;
  week_id?: string | null;
  deadline?: string | null;
}

interface ProjectDocumentsListProps {
  moduleId: string;
  projectType: 'minor' | 'major';
  weekId?: string;
}

const ProjectDocumentsList = ({ moduleId, projectType, weekId }: ProjectDocumentsListProps) => {
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tableName = projectType === 'minor' ? 'minor_project_documents' : 'major_project_documents';

  useEffect(() => {
    fetchDocuments();
  }, [moduleId, projectType, weekId]);

  const fetchDocuments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build query based on project type
      if (projectType === 'minor') {
        let query = supabase
          .from('minor_project_documents')
          .select('*')
          .eq('module_id', moduleId)
          .order('created_at', { ascending: false });

        if (weekId) {
          query = query.eq('week_id', weekId);
        }

        const { data, error: fetchError } = await query;

        if (fetchError) throw fetchError;

        if (data) {
          const transformedData: ProjectDocument[] = data.map((doc) => ({
            id: doc.id,
            title: doc.title,
            description: doc.description,
            attachment_url: doc.attachment_url,
            video_url: doc.video_url,
            is_locked: doc.is_locked || false,
            created_at: doc.created_at || '',
            module_id: doc.module_id,
            week_id: doc.week_id,
            deadline: doc.deadline
          }));

          setDocuments(transformedData);
        } else {
          setDocuments([]);
        }
      } else {
        // Handle major projects
        const { data, error: fetchError } = await supabase
          .from('major_project_documents')
          .select('*')
          .eq('module_id', moduleId)
          .order('created_at', { ascending: false });

        if (fetchError) throw fetchError;

        if (data) {
          const transformedData: ProjectDocument[] = data.map((doc) => ({
            id: doc.id,
            title: doc.title,
            description: doc.description,
            attachment_url: doc.attachment_url,
            video_url: doc.video_url,
            is_locked: doc.is_locked || false,
            created_at: doc.created_at || '',
            module_id: doc.module_id,
            week_id: undefined, // Major projects don't have week_id
            deadline: doc.deadline
          }));

          setDocuments(transformedData);
        } else {
          setDocuments([]);
        }
      }
    } catch (error) {
      console.error('Error fetching project documents:', error);
      setError('Failed to load project documents');
      toast({
        title: 'Error',
        description: 'Failed to load project documents',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLockToggle = (documentId: string, isLocked: boolean) => {
    setDocuments(prev => 
      prev.map(doc => 
        doc.id === documentId ? { ...doc, is_locked: isLocked } : doc
      )
    );
  };

  if (isLoading) {
    return (
      <Card className="border-indigo-200">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>Loading {projectType} project documents...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (documents.length === 0) {
    return (
      <Card className="border-indigo-200">
        <CardHeader>
          <CardTitle className="text-lg font-medium flex items-center">
            <FolderOpen className="h-5 w-5 mr-2 text-indigo-600" />
            {projectType === 'minor' ? 'Minor' : 'Major'} Project Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            No {projectType} project documents found for this module.
            {projectType === 'minor' && weekId && ` (Week ${weekId})`}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-indigo-800 flex items-center">
        <FolderOpen className="h-5 w-5 mr-2" />
        {projectType === 'minor' ? 'Minor' : 'Major'} Project Documents 
        {projectType === 'minor' && weekId && ` - Week ${weekId}`}
        <span className="ml-2 text-sm text-gray-500">({documents.length})</span>
      </h3>
      
      <div className="grid gap-4">
        {documents.map((document) => (
          <ProjectDocumentCard
            key={document.id}
            document={document}
            projectType={projectType}
            onLockToggle={handleLockToggle}
          />
        ))}
      </div>
    </div>
  );
};

export default ProjectDocumentsList;
