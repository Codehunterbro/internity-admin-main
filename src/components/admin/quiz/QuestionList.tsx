
import { Button } from '@/components/ui/button';
import QuizQuestion from './QuizQuestion';
import { QuizQuestion as QuizQuestionType } from '@/utils/quizUtils';
import { Switch } from '@/components/ui/switch';
import { Lock, Unlock } from 'lucide-react';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { updateQuizLockStatus } from '@/utils/quizUtils';

interface QuestionListProps {
  quizQuestions: QuizQuestionType[];
  handleViewQuestion: (index: number) => void;
  startEditingQuestion: (question: QuizQuestionType) => void;
  handleDeleteQuestion: (questionId: string) => void;
  editingQuestionId: string | null;
  questionText: string; 
  setQuestionText: (text: string) => void;
  options: string[];
  handleOptionChange: (index: number, value: string) => void;
  correctOption: string;
  setCorrectOption: (option: string) => void;
  updateQuestion: (questionId: string) => Promise<void>;
  cancelEditingQuestion: () => void;
  currentQuestion: number;
  isSubmitting: boolean;
  isQuizLocked?: boolean;
  onToggleLock?: () => void;
}

const QuestionList = ({
  quizQuestions,
  handleViewQuestion,
  startEditingQuestion,
  handleDeleteQuestion,
  editingQuestionId,
  questionText,
  setQuestionText,
  options,
  handleOptionChange,
  correctOption,
  setCorrectOption,
  updateQuestion,
  cancelEditingQuestion,
  currentQuestion,
  isSubmitting,
  isQuizLocked = false,
  onToggleLock
}: QuestionListProps) => {
  const [isUpdatingLock, setIsUpdatingLock] = useState(false);
  
  if (quizQuestions.length === 0) {
    return (
      <div className="text-gray-500 italic text-center py-4">
        No questions added yet. Create your first question below.
      </div>
    );
  }
  
  // Handler for quiz lock toggle with direct database update
  const handleLockToggle = async () => {
    if (!quizQuestions.length || !quizQuestions[0].lesson_id) return;
    
    try {
      setIsUpdatingLock(true);
      const lessonId = quizQuestions[0].lesson_id;
      const newLockStatus = !isQuizLocked;
      
      const success = await updateQuizLockStatus(lessonId, newLockStatus);
      
      if (success) {
        toast({
          title: `Quiz ${newLockStatus ? 'Locked' : 'Unlocked'}`,
          description: `Quiz has been ${newLockStatus ? 'locked' : 'unlocked'} successfully.`
        });
        
        // Call the parent component's toggle handler if provided
        if (onToggleLock) onToggleLock();
      } else {
        throw new Error('Failed to update quiz lock status');
      }
    } catch (error) {
      console.error('Error updating quiz lock status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update quiz lock status.',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingLock(false);
    }
  };

  return (
    <div className="space-y-3 mb-6">
      <div className="flex justify-between items-center">
        <h4 className="font-medium">Existing Questions</h4>
        {quizQuestions.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs">
              Quiz {isUpdatingLock ? 'Updating...' : isQuizLocked ? 'Locked' : 'Unlocked'}
            </span>
            <Switch 
              checked={!isQuizLocked} 
              onCheckedChange={handleLockToggle}
              disabled={isUpdatingLock}
              className="data-[state=checked]:bg-green-500"
            />
            {isQuizLocked ? (
              <Lock className="h-4 w-4 text-red-500" />
            ) : (
              <Unlock className="h-4 w-4 text-green-500" />
            )}
          </div>
        )}
      </div>

      {quizQuestions.map((question, index) => (
        <QuizQuestion
          key={question.id}
          question={question}
          index={index}
          onEdit={startEditingQuestion}
          onDelete={handleDeleteQuestion}
          editingQuestionId={editingQuestionId}
          questionText={questionText}
          setQuestionText={setQuestionText}
          options={options}
          handleOptionChange={handleOptionChange}
          correctOption={correctOption}
          setCorrectOption={setCorrectOption}
          updateQuestion={updateQuestion}
          cancelEditingQuestion={cancelEditingQuestion}
          isSubmitting={isSubmitting}
        />
      ))}
      
      <div className="flex flex-wrap gap-2 mt-4">
        {quizQuestions.length > 0 && !editingQuestionId && (
          <>
            {Array.from({ length: quizQuestions.length }).map((_, index) => (
              <Button
                key={index}
                variant={currentQuestion === index + 1 ? "default" : "outline"}
                size="sm"
                className={currentQuestion === index + 1 ? "bg-purple-500" : ""}
                onClick={() => handleViewQuestion(index)}
              >
                {index + 1}
              </Button>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default QuestionList;
