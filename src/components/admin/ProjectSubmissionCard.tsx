
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, User, BookOpen, Calendar, Star } from 'lucide-react';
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

interface ProjectSubmissionCardProps {
  submission: ProjectSubmission;
  onScoreUpdate: (submissionId: string, score: string, type: 'minor' | 'major') => void;
}

const ProjectSubmissionCard = ({ submission, onScoreUpdate }: ProjectSubmissionCardProps) => {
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
    <Card className="border-indigo-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-medium">{submission.title}</CardTitle>
          <Badge className={getStatusColor(submission.status)}>
            {submission.status}
          </Badge>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center">
            <User className="h-4 w-4 mr-1" />
            <span>{submission.student_name || 'Unknown Student'}</span>
          </div>
          <div className="flex items-center">
            <BookOpen className="h-4 w-4 mr-1" />
            <span>{submission.course_name || 'Unknown Course'}</span>
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            <span>
              {submission.submission_date 
                ? new Date(submission.submission_date).toLocaleDateString()
                : 'Not submitted'
              }
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Project Type:</span>
          <Badge variant="outline">
            {submission.type === 'minor' ? 'Minor Project' : 'Major Project'}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Deadline:</span>
          <span className="text-gray-600">
            {new Date(submission.deadline).toLocaleDateString()}
          </span>
        </div>
        
        {submission.attachment_url && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <div className="flex items-center">
              <ExternalLink className="h-4 w-4 text-blue-500 mr-2" />
              <span className="text-sm font-medium">Project Attachment</span>
            </div>
            <Button size="sm" variant="outline" asChild>
              <a 
                href={submission.attachment_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center"
              >
                View <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          </div>
        )}
        
        {submission.video_url && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
            <div className="flex items-center">
              <ExternalLink className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-sm font-medium">Video Submission</span>
            </div>
            <Button size="sm" variant="outline" asChild>
              <a 
                href={submission.video_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center"
              >
                Watch <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          </div>
        )}

        <div className="border-t pt-4">
          <div className="space-y-3">
            <Label htmlFor={`score-${submission.id}`} className="text-sm font-medium flex items-center">
              <Star className="h-4 w-4 mr-1" />
              Score
            </Label>
            <div className="flex space-x-2">
              <Input
                id={`score-${submission.id}`}
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="Enter score (e.g., 85/100, A+, etc.)"
                className="flex-1"
              />
              <Button 
                onClick={handleScoreSubmit}
                disabled={isUpdating}
                size="sm"
              >
                {isUpdating ? 'Updating...' : 'Update Score'}
              </Button>
            </div>
            {submission.score && (
              <div className="text-sm text-gray-600">
                Current Score: <span className="font-medium">{submission.score}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectSubmissionCard;
