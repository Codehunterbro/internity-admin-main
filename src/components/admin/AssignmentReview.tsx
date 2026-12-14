
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage } from '@/components/ui/form';
import { toast } from '@/hooks/use-toast';
import { FileText, Download, Save, Check } from 'lucide-react';
import { format } from 'date-fns';
import { submitAssignmentFeedback } from '@/utils/fileUploadUtils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const feedbackSchema = z.object({
  feedback: z.string().min(1, 'Feedback is required'),
  score: z.string().min(1, 'Score is required')
});

interface AssignmentReviewProps {
  assignment: {
    id: string;
    title: string;
    description?: string;
    instructions?: string;
    deadline: string;
    status: string;
    submission_url?: string;
    feedback?: string;
    score?: string;
    submission_date?: string;
    user?: {
      id: string;
      name: string;
    };
  };
  onFeedbackSubmit?: () => void;
}

const AssignmentReview = ({
  assignment,
  onFeedbackSubmit
}: AssignmentReviewProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<z.infer<typeof feedbackSchema>>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      feedback: assignment.feedback || '',
      score: assignment.score || ''
    }
  });
  
  const hasSubmission = !!assignment.submission_url;
  const isGraded = assignment.status === 'graded';
  
  const handleSubmit = async (values: z.infer<typeof feedbackSchema>) => {
    try {
      setIsSubmitting(true);
      
      await submitAssignmentFeedback(
        assignment.id,
        values.feedback,
        values.score
      );
      
      toast({
        title: 'Feedback Submitted',
        description: 'Feedback has been sent to the student.',
      });
      
      if (onFeedbackSubmit) onFeedbackSubmit();
      
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast({
        title: 'Submission Failed',
        description: 'There was an error submitting the feedback.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{assignment.title}</CardTitle>
        <CardDescription>
          <div className="flex flex-col space-y-1 mt-1">
            {assignment.user && (
              <span>Student: {assignment.user.name}</span>
            )}
            <div className="flex items-center text-muted-foreground">
              <span>Due: {format(new Date(assignment.deadline), 'PPP')}</span>
              {assignment.submission_date && (
                <span className="ml-4">
                  Submitted: {format(new Date(assignment.submission_date), 'PPP')}
                </span>
              )}
            </div>
          </div>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {(assignment.description || assignment.instructions) && (
          <div className="bg-gray-50 p-4 rounded-md">
            {assignment.description && (
              <div className="mb-3">
                <h3 className="text-sm font-medium mb-1">Project Details</h3>
                <p className="text-sm text-gray-700">{assignment.description}</p>
              </div>
            )}
            
            {assignment.instructions && (
              <div>
                <h3 className="text-sm font-medium mb-1">Instructions</h3>
                <div className="text-sm text-gray-700 whitespace-pre-line">{assignment.instructions}</div>
              </div>
            )}
          </div>
        )}
        
        <div>
          <h3 className="text-sm font-medium mb-2">Student Submission</h3>
          
          {hasSubmission ? (
            <div className="border rounded-md p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">Submission File</p>
                {assignment.submission_date && (
                  <p className="text-sm text-gray-500">
                    Submitted on {format(new Date(assignment.submission_date), 'PPP')}
                  </p>
                )}
              </div>
              <Button variant="outline" asChild>
                <a href={assignment.submission_url} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4 mr-2" />
                  View Submission
                </a>
              </Button>
            </div>
          ) : (
            <div className="text-center py-6 border rounded-md text-gray-500">
              No submission yet
            </div>
          )}
        </div>
        
        {hasSubmission && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 85/100 or A-" 
                        {...field} 
                        disabled={isGraded && !isSubmitting}
                      />
                    </FormControl>
                    <FormDescription>
                      Enter the score for this project
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="feedback"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Feedback</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Provide detailed feedback about the student's work..." 
                        className="min-h-[150px]"
                        {...field}
                        disabled={isGraded && !isSubmitting}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide constructive feedback to help the student improve.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {!isGraded && (
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                  {!isSubmitting && <Save className="h-4 w-4 ml-2" />}
                </Button>
              )}
              
              {isGraded && (
                <div className="bg-green-50 border border-green-200 rounded-md p-3 text-center">
                  <div className="flex justify-center items-center text-green-800">
                    <Check className="h-5 w-5 mr-2" />
                    <span className="font-medium">Feedback Provided</span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700">
                    This project has been reviewed and feedback has been provided to the student.
                  </p>
                </div>
              )}
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
};

export default AssignmentReview;
