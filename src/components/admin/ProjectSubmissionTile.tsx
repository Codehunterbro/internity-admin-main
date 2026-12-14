
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ProjectSubmission {
  id: string;
  title: string;
  user_id: string;
  module_id: string;
  status: string;
  submission_date: string;
  score: string | null;
  attachment_url: string | null;
  video_url: string | null;
  deadline: string;
  type: 'minor' | 'major';
  student_name?: string;
  course_name?: string;
}

interface ProjectSubmissionTileProps {
  submission: ProjectSubmission;
  onScoreUpdate: (submissionId: string, score: string, type: 'minor' | 'major') => void;
}

const ProjectSubmissionTile = ({ submission, onScoreUpdate }: ProjectSubmissionTileProps) => {
  const [score, setScore] = useState(submission.score || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleScoreSubmit = async () => {
    if (!score.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a score',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsUpdating(true);
      
      const tableName = submission.type === 'minor' ? 'minor_projects' : 'major_projects';
      
      const { error } = await supabase
        .from(tableName)
        .update({ 
          score: score.trim(),
          status: 'graded'
        })
        .eq('id', submission.id);

      if (error) throw error;

      onScoreUpdate(submission.id, score.trim(), submission.type);
      
      toast({
        title: 'Success',
        description: 'Score updated successfully',
      });
    } catch (error) {
      console.error('Error updating score:', error);
      toast({
        title: 'Error',
        description: 'Failed to update score',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'graded':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-100 p-4 hover:shadow-sm transition-shadow">
      <div className="grid grid-cols-12 gap-3 items-center">
        {/* Student Name & Title */}
        <div className="col-span-3">
          <div className="space-y-1">
            <div className="text-sm font-medium text-gray-900 truncate">
              {submission.student_name}
            </div>
            <div className="text-xs text-gray-500 truncate">
              {submission.title}
            </div>
          </div>
        </div>

        {/* Course */}
        <div className="col-span-2">
          <div className="text-xs text-gray-600 truncate">
            {submission.course_name}
          </div>
        </div>

        {/* Project Type */}
        <div className="col-span-1">
          <Badge variant="outline" className="text-xs">
            {submission.type === 'minor' ? 'Minor' : 'Major'}
          </Badge>
        </div>

        {/* Status */}
        <div className="col-span-1">
          <Badge className={`text-xs ${getStatusColor(submission.status)}`}>
            {submission.status}
          </Badge>
        </div>

        {/* Submission Date */}
        <div className="col-span-1">
          <div className="text-xs text-gray-600">
            {submission.submission_date 
              ? new Date(submission.submission_date).toLocaleDateString()
              : 'Not submitted'
            }
          </div>
        </div>

        {/* Links */}
        <div className="col-span-2">
          <div className="flex space-x-1">
            {submission.attachment_url && (
              <Button size="sm" variant="outline" className="h-6 w-6 p-0" asChild>
                <a 
                  href={submission.attachment_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  title="View File"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            )}
            {submission.video_url && (
              <Button size="sm" variant="outline" className="h-6 w-6 p-0" asChild>
                <a 
                  href={submission.video_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  title="View Video"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Score Input */}
        <div className="col-span-2">
          <div className="flex items-center space-x-1">
            <Input
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Score"
              className="h-6 text-xs w-16"
            />
            <Button 
              onClick={handleScoreSubmit}
              disabled={isUpdating}
              size="sm"
              className="h-6 px-2 text-xs"
            >
              {isUpdating ? '...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectSubmissionTile;
