
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, FolderOpen, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import ProjectSubmissionTile from '@/components/admin/ProjectSubmissionTile';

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

const AdminProjectSubmissions = () => {
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch minor projects (has title column)
      const { data: minorProjectsData, error: minorError } = await supabase
        .from('minor_projects')
        .select(`
          id,
          title,
          user_id,
          module_id,
          status,
          submission_date,
          score,
          attachment_url,
          video_url,
          deadline
        `)
        .not('submission_date', 'is', null);

      if (minorError) throw minorError;

      // Fetch major projects (no title column)
      const { data: majorProjectsData, error: majorError } = await supabase
        .from('major_projects')
        .select(`
          id,
          user_id,
          module_id,
          status,
          submission_date,
          score,
          attachment_url,
          video_url,
          deadline
        `)
        .not('submission_date', 'is', null);

      if (majorError) throw majorError;

      // Create submissions array with explicit typing
      const allSubmissions: ProjectSubmission[] = [];
      
      // Process minor projects
      if (minorProjectsData) {
        for (const project of minorProjectsData) {
          allSubmissions.push({
            id: project.id,
            title: project.title || '',
            user_id: project.user_id,
            module_id: project.module_id || '',
            status: project.status || 'not_submitted',
            submission_date: project.submission_date || '',
            score: project.score,
            attachment_url: project.attachment_url,
            video_url: project.video_url,
            deadline: project.deadline,
            type: 'minor'
          });
        }
      }
      
      // Process major projects - we'll get the course title later
      if (majorProjectsData) {
        for (const project of majorProjectsData) {
          allSubmissions.push({
            id: project.id,
            title: '', // Will be filled with course title
            user_id: project.user_id,
            module_id: project.module_id,
            status: project.status || 'not_submitted',
            submission_date: project.submission_date || '',
            score: project.score,
            attachment_url: project.attachment_url,
            video_url: project.video_url,
            deadline: project.deadline,
            type: 'major'
          });
        }
      }

      // Fetch student names and course names
      const userIds = [...new Set(allSubmissions.map(s => s.user_id))];
      const moduleIds = [...new Set(allSubmissions.map(s => s.module_id))];

      // Fetch profiles for student names
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      // Fetch modules and courses for course names
      const { data: modules } = await supabase
        .from('modules')
        .select(`
          id,
          title,
          courses (
            title
          )
        `)
        .in('id', moduleIds);

      // Map student names and course names to submissions
      const enrichedSubmissions = allSubmissions.map(submission => {
        const profile = profiles?.find(p => p.id === submission.user_id);
        const module = modules?.find(m => m.id === submission.module_id);
        const courseTitle = (module?.courses as any)?.title || 'Unknown Course';
        
        return {
          ...submission,
          // For major projects, use the course title as the project title
          title: submission.type === 'major' ? courseTitle : submission.title,
          student_name: profile?.full_name || 'Unknown Student',
          course_name: courseTitle
        };
      });

      // Sort by submission date (newest first)
      enrichedSubmissions.sort((a, b) => 
        new Date(b.submission_date).getTime() - new Date(a.submission_date).getTime()
      );

      setSubmissions(enrichedSubmissions);
    } catch (error) {
      console.error('Error fetching project submissions:', error);
      setError('Failed to load project submissions');
      toast({
        title: 'Error',
        description: 'Failed to load project submissions',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleScoreUpdate = (submissionId: string, score: string, type: 'minor' | 'major') => {
    setSubmissions(prev =>
      prev.map(submission =>
        submission.id === submissionId && submission.type === type
          ? { ...submission, score, status: 'graded' }
          : submission
      )
    );
  };

  const filteredSubmissions = submissions.filter(submission => {
    const statusMatch = statusFilter === 'all' || submission.status === statusFilter;
    const typeMatch = typeFilter === 'all' || submission.type === typeFilter;
    return statusMatch && typeMatch;
  });

  if (isLoading) {
    return (
      <AdminLayout>
        <Card className="border-indigo-200">
          <CardContent className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading project submissions...</span>
          </CardContent>
        </Card>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Project Submissions</h1>
            <p className="text-gray-600">Review and score student project submissions</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="graded">Graded</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="minor">Minor</SelectItem>
                <SelectItem value="major">Major</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <Card className="border-indigo-200">
            <CardHeader>
              <CardTitle className="text-lg font-medium flex items-center">
                <FolderOpen className="h-5 w-5 mr-2 text-indigo-600" />
                Project Submissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                No project submissions found.
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-indigo-800 flex items-center">
                <FolderOpen className="h-5 w-5 mr-2" />
                Project Submissions
                <span className="ml-2 text-sm text-gray-500">({filteredSubmissions.length})</span>
              </h3>
            </div>
            
            {/* Table Header */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-12 gap-3 text-xs font-medium text-gray-500">
                <div className="col-span-3">Student & Title</div>
                <div className="col-span-2">Course</div>
                <div className="col-span-1">Type</div>
                <div className="col-span-1">Status</div>
                <div className="col-span-1">Submitted</div>
                <div className="col-span-2">Links</div>
                <div className="col-span-2">Score</div>
              </div>
            </div>
            
            {/* Submissions List */}
            <div className="space-y-2">
              {filteredSubmissions.map((submission) => (
                <ProjectSubmissionTile
                  key={`${submission.type}-${submission.id}`}
                  submission={submission}
                  onScoreUpdate={handleScoreUpdate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminProjectSubmissions;
