
import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/date-picker';
import { toast } from '@/hooks/use-toast';
import { Save, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface AssignmentCreatorProps {
  moduleId: string;
  weekId?: string | number;
  onAssignmentCreated?: () => void;
}

const AssignmentCreator = ({
  moduleId,
  weekId,
  onAssignmentCreated
}: AssignmentCreatorProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [deadline, setDeadline] = useState<Date | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please provide a title for the minor project.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!deadline) {
      toast({
        title: 'Missing Information',
        description: 'Please set a deadline for the minor project.',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Get current user info (for admin use)
      const { data: { user } } = await supabase.auth.getUser();
      
      // Determine course ID by querying for the module's course
      let courseId = '00000000-0000-0000-0000-000000000000'; // Default fallback
      
      // Try to get the actual course ID from the module
      const { data: moduleData, error: moduleError } = await supabase
        .from('modules')
        .select('course_id')
        .eq('id', moduleId)
        .single();
      
      if (!moduleError && moduleData) {
        courseId = moduleData.course_id;
      }
      
      // Use hardcoded admin user_id for assignments created by admin
      const adminUserId = '00000000-0000-0000-0000-000000000000';
      
      const { data, error } = await supabase
        .from('minor_projects')
        .insert({
          module_id: moduleId,
          course_id: courseId,
          user_id: adminUserId,
          week_id: weekId?.toString() || null,
          title: title.trim(),
          description: description.trim() || null,
          instructions: instructions.trim() || null,
          deadline: deadline.toISOString(),
          status: 'not_submitted',
          is_locked: true // Default to locked
        })
        .select()
        .single();
      
      if (error) throw error;
      
      toast({
        title: 'Minor Project Created',
        description: 'The minor project has been successfully created.',
      });
      
      // Reset form
      setTitle('');
      setDescription('');
      setInstructions('');
      setDeadline(undefined);
      
      if (onAssignmentCreated) onAssignmentCreated();
      
    } catch (error) {
      console.error('Error creating minor project:', error);
      toast({
        title: 'Failed to Create Minor Project',
        description: 'There was an error creating the minor project.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Minor Project</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Project Title</Label>
            <Input
              id="title"
              placeholder="Enter project title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Enter a brief description of the project"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          
          <div>
            <Label htmlFor="instructions">Instructions (Optional)</Label>
            <Textarea
              id="instructions"
              placeholder="Enter detailed instructions for the project"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={5}
            />
          </div>
          
          <div>
            <Label htmlFor="deadline">Deadline</Label>
            <DatePicker
              date={deadline}
              setDate={setDeadline}
              className="w-full"
            />
          </div>
          
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Creating...' : 'Create Minor Project'}
            {!isSubmitting && <Plus className="ml-2 h-4 w-4" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default AssignmentCreator;
