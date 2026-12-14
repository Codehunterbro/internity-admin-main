
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, FileText, Image, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Achievement {
  id: string;
  title: string;
  description?: string;
  attachment_url?: string;
  file_type?: string;
  file_size?: string;
  uploaded_by?: string;
}

interface AchievementsListProps {
  studentId: string;
  refreshTrigger: number;
}

const AchievementsList = ({ studentId, refreshTrigger }: AchievementsListProps) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: achievements, isLoading, refetch, error } = useQuery({
    queryKey: ['student-achievements', studentId, refreshTrigger],
    queryFn: async () => {
      console.log('Fetching achievements for student:', studentId);
      
      const { data, error } = await supabase
        .from('student_achievements')
        .select('*')
        .eq('user_id', studentId)
        .order('id', { ascending: false });
      
      if (error) {
        console.error('Error fetching achievements:', error);
        throw error;
      }
      
      console.log('Fetched achievements:', data);
      return data as Achievement[];
    },
    retry: 2
  });

  const handleDownload = async (achievement: Achievement) => {
    if (!achievement.attachment_url) {
      toast.error('No file attached to this achievement');
      return;
    }
    
    try {
      // Open the file in a new tab for download
      const link = document.createElement('a');
      link.href = achievement.attachment_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = achievement.title;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Download started');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const handleDelete = async (achievementId: string) => {
    setDeletingId(achievementId);
    
    try {
      const achievement = achievements?.find(a => a.id === achievementId);
      
      if (!achievement) {
        toast.error('Achievement not found');
        return;
      }

      // Delete from storage if file exists
      if (achievement.attachment_url) {
        try {
          // Extract file path from URL
          const urlParts = achievement.attachment_url.split('/');
          const fileName = urlParts[urlParts.length - 1];
          const filePath = `${studentId}/${fileName}`;
          
          console.log('Deleting file from storage:', filePath);
          
          const { error: storageError } = await supabase.storage
            .from('student-achievements')
            .remove([filePath]);
          
          if (storageError) {
            console.error('Storage delete error:', storageError);
            // Continue with database deletion even if storage deletion fails
          } else {
            console.log('File deleted from storage successfully');
          }
        } catch (storageError) {
          console.error('Error deleting from storage:', storageError);
          // Continue with database deletion
        }
      }
      
      // Delete from database
      console.log('Deleting achievement from database:', achievementId);
      
      const { error: dbError } = await supabase
        .from('student_achievements')
        .delete()
        .eq('id', achievementId);
      
      if (dbError) {
        console.error('Database delete error:', dbError);
        toast.error(`Failed to delete achievement: ${dbError.message}`);
        return;
      }
      
      console.log('Achievement deleted successfully from database');
      toast.success('Achievement deleted successfully');
      refetch();
      
    } catch (error) {
      console.error('Unexpected error deleting achievement:', error);
      toast.error('An unexpected error occurred while deleting');
    } finally {
      setDeletingId(null);
    }
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="h-5 w-5 text-gray-600" />;
    
    if (fileType.startsWith('image/')) {
      return <Image className="h-5 w-5 text-blue-600" />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-600" />;
    }
    
    return <FileText className="h-5 w-5 text-gray-600" />;
  };

  const getFileTypeLabel = (fileType?: string) => {
    if (!fileType) return 'File';
    
    if (fileType.startsWith('image/')) {
      return 'Image file';
    } else if (fileType === 'application/pdf') {
      return 'PDF document';
    }
    
    return 'Document';
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">Loading achievements...</div>
      </div>
    );
  }

  if (error) {
    console.error('Query error:', error);
    return (
      <div className="text-center py-8">
        <div className="text-red-500">Error loading achievements. Please try again.</div>
      </div>
    );
  }

  if (!achievements || achievements.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">No achievements found for this student.</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {achievements.map((achievement) => (
        <Card key={achievement.id} className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h3 className="font-semibold text-lg text-gray-900">{achievement.title}</h3>
              </div>
              
              {achievement.description && (
                <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                  {achievement.description}
                </p>
              )}
              
              {achievement.file_size && (
                <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
                  <span>File size: {achievement.file_size}</span>
                </div>
              )}
              
              {achievement.attachment_url && (
                <div className="flex items-center space-x-2">
                  {getFileIcon(achievement.file_type)}
                  <span className="text-sm text-gray-700">
                    {getFileTypeLabel(achievement.file_type)}
                  </span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              {achievement.attachment_url && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDownload(achievement)}
                  className="text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              )}
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                    disabled={deletingId === achievement.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Achievement</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{achievement.title}"? This action cannot be undone and will also remove the associated file.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDelete(achievement.id)}
                      className="bg-red-600 hover:bg-red-700"
                      disabled={deletingId === achievement.id}
                    >
                      {deletingId === achievement.id ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default AchievementsList;
