
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { Clock, Upload, CheckCircle, FileText } from 'lucide-react';
import FileUpload from '@/components/common/FileUpload';
import { format } from 'date-fns';
import { submitAssignment } from '@/utils/fileUploadUtils';

interface AssignmentSubmissionProps {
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
  };
  onSubmissionComplete?: () => void;
  readOnly?: boolean;
}

const AssignmentSubmission = ({
  assignment,
  onSubmissionComplete,
  readOnly = false
}: AssignmentSubmissionProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const isSubmitted = assignment.status === 'submitted' || assignment.status === 'graded';
  const isGraded = assignment.status === 'graded';
  const isPastDeadline = new Date(assignment.deadline) < new Date();
  
  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };
  
  const handleFileRemove = () => {
    setSelectedFile(null);
  };
  
  const handleSubmit = async () => {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select a file to submit',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      setIsUploading(true);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);
      
      // Submit the project
      await submitAssignment(assignment.id, selectedFile);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setTimeout(() => {
        setIsUploading(false);
        setSelectedFile(null);
        toast({
          title: 'Project Submitted',
          description: 'Your project has been submitted successfully.',
        });
        if (onSubmissionComplete) onSubmissionComplete();
      }, 500);
      
    } catch (error) {
      console.error('Error submitting project:', error);
      setIsUploading(false);
      toast({
        title: 'Submission Failed',
        description: 'There was an error submitting your project.',
        variant: 'destructive'
      });
    }
  };
  
  const getSubmissionElement = () => {
    if (readOnly) {
      return (
        <div className="text-center py-4 text-gray-500">
          This is a view-only mode
        </div>
      );
    }
    
    if (isGraded) {
      return (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center text-green-800 mb-2">
              <CheckCircle className="h-5 w-5 mr-2" />
              <span className="font-medium">Project Graded</span>
            </div>
            <div className="mb-2">
              <span className="font-medium">Score:</span> {assignment.score || "N/A"}
            </div>
            <div>
              <span className="font-medium">Feedback:</span>
              <p className="mt-2 text-gray-800 whitespace-pre-line">{assignment.feedback || "No feedback provided."}</p>
            </div>
          </div>
          
          {assignment.submission_url && (
            <div className="text-center">
              <Button variant="outline" asChild>
                <a href={assignment.submission_url} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4 mr-2" />
                  View Your Submission
                </a>
              </Button>
            </div>
          )}
        </div>
      );
    }
    
    if (isSubmitted) {
      return (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <div className="flex items-center text-blue-800">
              <CheckCircle className="h-5 w-5 mr-2" />
              <span className="font-medium">Project Submitted</span>
            </div>
          </div>
          
          {assignment.submission_url && (
            <div className="text-center">
              <Button variant="outline" asChild>
                <a href={assignment.submission_url} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4 mr-2" />
                  View Your Submission
                </a>
              </Button>
            </div>
          )}
        </div>
      );
    }
    
    if (isPastDeadline) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-center">
          <div className="text-red-800 font-medium mb-2">Deadline Passed</div>
          <p className="text-gray-700">The deadline for this project has passed.</p>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        <FileUpload
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          selectedFile={selectedFile}
          isUploading={isUploading}
          progress={uploadProgress}
          label="Upload project submission"
          className="mb-4"
        />
        
        <Button 
          className="w-full" 
          onClick={handleSubmit}
          disabled={!selectedFile || isUploading}
        >
          {isUploading ? 'Uploading...' : 'Submit Project'}
          {!isUploading && <Upload className="h-4 w-4 ml-2" />}
        </Button>
      </div>
    );
  };
  
  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>{assignment.title}</CardTitle>
        <CardDescription>
          <div className="flex items-center text-muted-foreground mt-1">
            <Clock className="h-4 w-4 mr-1" />
            <span>Due: {format(new Date(assignment.deadline), 'PPP')}</span>
          </div>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {assignment.description && (
          <div>
            <h3 className="text-sm font-medium mb-2">Description</h3>
            <p className="text-sm text-gray-700">{assignment.description}</p>
          </div>
        )}
        
        {assignment.instructions && (
          <div>
            <h3 className="text-sm font-medium mb-2">Instructions</h3>
            <div className="text-sm text-gray-700 whitespace-pre-line">{assignment.instructions}</div>
          </div>
        )}
        
        <Separator />
        
        <div>
          <h3 className="text-sm font-medium mb-4">Your Submission</h3>
          {getSubmissionElement()}
        </div>
      </CardContent>
    </Card>
  );
};

export default AssignmentSubmission;
