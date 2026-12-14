
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { SearchIcon, Clock, CheckCircle, AlertTriangle, Youtube, FileText } from 'lucide-react';
import AssignmentSubmission from '@/components/learning/AssignmentSubmission';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchAssignmentsAndProjects();
  }, []);
  
  const fetchAssignmentsAndProjects = async () => {
    try {
      setIsLoading(true);
      
      // Fetch minor projects for assignments
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('minor_projects')
        .select('*, modules:module_id(title)')
        .order('deadline', { ascending: false });
      
      if (assignmentsError) throw assignmentsError;
      
      // Fetch major projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('major_projects')
        .select('*, modules:module_id(title)')
        .order('deadline', { ascending: false });
      
      if (projectsError) throw projectsError;
      
      setAssignments(assignmentsData || []);
      setProjects(projectsData || []);
      
    } catch (error) {
      console.error('Error fetching assignments:', error);
      toast({
        title: 'Error',
        description: 'Failed to load assignments and projects.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const filterItems = (items: any[], query: string) => {
    if (!query.trim()) return items;
    
    const lowerCaseQuery = query.toLowerCase();
    return items.filter(item => 
      item.title?.toLowerCase().includes(lowerCaseQuery) ||
      item.description?.toLowerCase().includes(lowerCaseQuery) ||
      item.modules?.title?.toLowerCase().includes(lowerCaseQuery)
    );
  };
  
  const filteredAssignments = filterItems(assignments, searchQuery);
  const filteredProjects = filterItems(projects, searchQuery);
  
  const renderStatusBadge = (status: string, deadline: string) => {
    const isPastDeadline = new Date(deadline) < new Date();
    
    if (status === 'graded') {
      return (
        <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs font-medium">
          <CheckCircle className="h-3 w-3" /> Graded
        </div>
      );
    }
    
    if (status === 'submitted') {
      return (
        <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-full text-xs font-medium">
          <CheckCircle className="h-3 w-3" /> Submitted
        </div>
      );
    }
    
    if (isPastDeadline) {
      return (
        <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-full text-xs font-medium">
          <AlertTriangle className="h-3 w-3" /> Overdue
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-1 text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full text-xs font-medium">
        <Clock className="h-3 w-3" /> Pending
      </div>
    );
  };
  
  const renderProjectResource = (submissionUrl: string | null) => {
    if (!submissionUrl) return null;
    
    if (submissionUrl.includes('youtube.com') || submissionUrl.includes('youtu.be')) {
      return (
        <div className="flex items-center gap-2 text-red-500 mb-4 text-sm">
          <Youtube className="h-4 w-4" />
          <a href={submissionUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
            Watch project video
          </a>
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-2 text-blue-500 mb-4 text-sm">
        <FileText className="h-4 w-4" />
        <a href={submissionUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
          View project resource
        </a>
      </div>
    );
  };
  
  return (
    <DashboardLayout>
      <div className="container py-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Assignments</h1>
            <p className="text-muted-foreground">Track and complete your assignments and projects</p>
          </div>
          
          <div className="relative w-full sm:w-64">
            <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search assignments..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <Tabs defaultValue="assignments">
          <TabsList className="mb-6">
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="projects">Major Projects</TabsTrigger>
          </TabsList>
          
          <TabsContent value="assignments">
            {isLoading ? (
              <div className="grid gap-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-5 bg-gray-200 w-64 mb-2 rounded"></div>
                      <div className="h-4 bg-gray-200 w-40 rounded"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-32 bg-gray-100 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredAssignments.length > 0 ? (
              <div className="grid gap-6">
                {filteredAssignments.map((assignment) => (
                  <Card key={assignment.id}>
                    <CardHeader className="flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{assignment.title}</CardTitle>
                        <div className="text-sm text-muted-foreground mt-1">
                          {assignment.modules?.title || 'No module'} - Week {assignment.week_id}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                          <Clock className="h-4 w-4" />
                          <span>{format(new Date(assignment.deadline), 'PPP')}</span>
                        </div>
                        {renderStatusBadge(assignment.status, assignment.deadline)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {renderProjectResource(assignment.submission_url)}
                      
                      {assignment.description && (
                        <div className="mb-4">
                          <h3 className="text-sm font-medium mb-2">Description</h3>
                          <p className="text-gray-700">{assignment.description}</p>
                        </div>
                      )}
                      
                      <AssignmentSubmission 
                        assignment={assignment} 
                        onSubmissionComplete={fetchAssignmentsAndProjects}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 mb-4">
                  <Clock className="h-6 w-6 text-gray-500" />
                </div>
                <h2 className="text-xl font-semibold">No assignments found</h2>
                <p className="text-muted-foreground mt-2">
                  {searchQuery ? 'Try a different search term' : 'You have no pending assignments at the moment'}
                </p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="projects">
            {isLoading ? (
              <div className="grid gap-4">
                {[1, 2].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-5 bg-gray-200 w-64 mb-2 rounded"></div>
                      <div className="h-4 bg-gray-200 w-40 rounded"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-32 bg-gray-100 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredProjects.length > 0 ? (
              <div className="grid gap-6">
                {filteredProjects.map((project) => (
                  <Card key={project.id}>
                    <CardHeader className="flex flex-row items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{project.title}</CardTitle>
                        <div className="text-sm text-muted-foreground mt-1">
                          {project.modules?.title || 'No module'}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                          <Clock className="h-4 w-4" />
                          <span>{format(new Date(project.deadline), 'PPP')}</span>
                        </div>
                        {renderStatusBadge(project.status, project.deadline)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {renderProjectResource(project.submission_url)}
                      
                      <div className="mb-4">
                        {project.description && (
                          <div className="mb-4">
                            <h3 className="text-sm font-medium mb-2">Description</h3>
                            <p className="text-gray-700">{project.description}</p>
                          </div>
                        )}
                        
                        {project.instructions && (
                          <div>
                            <h3 className="text-sm font-medium mb-2">Instructions</h3>
                            <div className="text-gray-700 whitespace-pre-line">{project.instructions}</div>
                          </div>
                        )}
                        
                        <Separator className="my-4" />
                        
                        {/* Project submission logic will be similar to assignment submission */}
                        <AssignmentSubmission 
                          assignment={{
                            ...project,
                            id: project.id
                          }}
                          onSubmissionComplete={fetchAssignmentsAndProjects}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 mb-4">
                  <CheckCircle className="h-6 w-6 text-gray-500" />
                </div>
                <h2 className="text-xl font-semibold">No projects found</h2>
                <p className="text-muted-foreground mt-2">
                  {searchQuery ? 'Try a different search term' : 'You have no pending projects at the moment'}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default StudentAssignments;
