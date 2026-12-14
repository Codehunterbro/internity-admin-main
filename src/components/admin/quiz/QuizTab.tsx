
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Save, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import QuestionList from './QuestionList';
import AddQuizQuestion from './AddQuizQuestion';
import { fetchQuizQuestions, QuizQuestion } from '@/utils/quizUtils';

interface QuizTabProps {
  lessonId: string | null;
}

const QuizTab = ({ lessonId }: QuizTabProps) => {
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [isQuizLocked, setIsQuizLocked] = useState(false);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOption, setCorrectOption] = useState('');
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load questions when lessonId changes or when component mounts
  useEffect(() => {
    const loadQuestions = async () => {
      if (!lessonId) return;
      
      try {
        setIsLoadingQuestions(true);
        console.log(`Loading questions for lesson ${lessonId}`);
        const questions = await fetchQuizQuestions(lessonId);
        console.log("Fetched questions:", questions);
        
        // Set quiz locked state from the first question
        if (questions.length > 0) {
          setIsQuizLocked(questions[0].is_quiz_locked || false);
        }
        
        // Get lesson title to use as quiz title
        const { data: lessonData } = await supabase
          .from('lessons')
          .select('title')
          .eq('id', lessonId)
          .maybeSingle();
          
        if (lessonData) {
          setQuizTitle(lessonData.title || '');
        }
        
        setQuizQuestions(questions);
      } catch (error) {
        console.error("Error loading questions:", error);
        toast({
          title: "Error loading questions",
          description: "Failed to load existing quiz questions",
          variant: "destructive"
        });
      } finally {
        setIsLoadingQuestions(false);
      }
    };
    
    loadQuestions();
  }, [lessonId]);

  const startEditingQuestion = (question: QuizQuestion) => {
    setEditingQuestionId(question.id);
    setQuestionText(question.question);
    setOptions(question.options?.length === 4 
      ? [...question.options] 
      : ['', '', '', '']);
    setCorrectOption(['A', 'B', 'C', 'D'][question.correct_answer]);
  };

  const cancelEditingQuestion = () => {
    setEditingQuestionId(null);
    setQuestionText('');
    setOptions(['', '', '', '']);
    setCorrectOption('');
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleViewQuestion = (questionIndex: number) => {
    if (questionIndex >= 0 && questionIndex < quizQuestions.length) {
      setCurrentQuestion(questionIndex + 1);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      console.log(`Deleting question ${questionId}`);
      const { error } = await supabase
        .from('quiz_questions')
        .delete()
        .eq('id', questionId);
      
      if (error) {
        console.error("Error deleting question:", error);
        throw error;
      }
      
      // Update local state
      setQuizQuestions(quizQuestions.filter(q => q.id !== questionId));
      
      toast({
        title: "Question deleted",
        description: "The quiz question has been removed",
      });
    } catch (error) {
      console.error('Error deleting question:', error);
      toast({
        title: 'Error deleting question',
        description: 'Failed to delete question',
        variant: 'destructive',
      });
    }
  };

  const updateQuestion = async (questionId: string) => {
    if (!questionText.trim() || options.some(opt => !opt.trim()) || !correctOption) {
      toast({
        title: "Question information required",
        description: "Please enter a question, all four options, and select a correct answer",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      const correctAnswerIndex = ['A', 'B', 'C', 'D'].indexOf(correctOption);
      
      console.log(`Updating question ${questionId}`);
      // Update the question
      const updateData = {
        question: questionText,
        options: options,
        correct_answer: correctAnswerIndex,
        explanation: null // Always set explanation to null
      };
      
      console.log("Update data:", updateData);
      
      const { data: updatedQuestion, error } = await supabase
        .from('quiz_questions')
        .update(updateData)
        .eq('id', questionId)
        .select()
        .single();
      
      if (error) {
        console.error("Error updating question:", error);
        throw error;
      }
      
      console.log("Question updated:", updatedQuestion);
      
      // Format the updated question to ensure it matches the QuizQuestion type
      const formattedQuestion: QuizQuestion = {
        id: updatedQuestion.id,
        lesson_id: updatedQuestion.lesson_id,
        question: updatedQuestion.question,
        options: ensureStringArray(updatedQuestion.options),
        correct_answer: updatedQuestion.correct_answer,
        explanation: null,
        order_index: updatedQuestion.order_index,
        is_quiz_locked: updatedQuestion.is_quiz_locked
      };
      
      // Update local state
      setQuizQuestions(quizQuestions.map(q => q.id === questionId ? formattedQuestion : q));
      
      // Reset form
      cancelEditingQuestion();
      
      toast({
        title: "Question updated",
        description: "Quiz question has been updated successfully",
      });
    } catch (error) {
      console.error('Error updating question:', error);
      toast({
        title: 'Error updating question',
        description: 'Failed to update question',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to ensure options is always a string array
  function ensureStringArray(options: any): string[] {
    if (Array.isArray(options)) {
      return options.map(opt => String(opt));
    }
    
    if (typeof options === 'object' && options !== null) {
      return Object.values(options).map(opt => String(opt));
    }
    
    console.warn("Unexpected options format:", options);
    return ['', '', '', ''];
  }

  const handleToggleLock = () => {
    setIsQuizLocked(!isQuizLocked);
  };

  const handleAddQuestion = async () => {
    if (!lessonId) {
      toast({
        title: "Error",
        description: "No lesson ID available",
        variant: "destructive"
      });
      return;
    }
    
    if (!questionText.trim() || options.some(opt => !opt.trim()) || !correctOption) {
      toast({
        title: "Question information required",
        description: "Please enter a question, all four options, and select a correct answer",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      const correctAnswerIndex = ['A', 'B', 'C', 'D'].indexOf(correctOption);
      
      // Calculate next order index
      const nextOrderIndex = quizQuestions.length;
      
      // Prepare the question data
      const questionData = {
        lesson_id: lessonId,
        question: questionText,
        options: options,
        correct_answer: correctAnswerIndex,
        order_index: nextOrderIndex,
        is_quiz_locked: isQuizLocked,
        explanation: null
      };
      
      // Insert the new question
      const { data, error } = await supabase
        .from('quiz_questions')
        .insert(questionData)
        .select();
      
      if (error) {
        console.error("Error adding question:", error);
        throw error;
      }
      
      console.log("Question added:", data);
      
      // Format and add the new question to state
      if (data && data[0]) {
        const newQuestion: QuizQuestion = {
          id: data[0].id,
          lesson_id: data[0].lesson_id,
          question: data[0].question,
          options: ensureStringArray(data[0].options),
          correct_answer: data[0].correct_answer,
          explanation: null,
          order_index: data[0].order_index,
          is_quiz_locked: data[0].is_quiz_locked
        };
        
        setQuizQuestions([...quizQuestions, newQuestion]);
        
        // Reset form for next question
        setQuestionText('');
        setOptions(['', '', '', '']);
        setCorrectOption('');
        
        // Update current question to the next one
        setCurrentQuestion(quizQuestions.length + 2);
        
        toast({
          title: "Question added",
          description: "New quiz question has been added successfully",
        });
        
        // Automatically update the lesson type to 'quiz'
        await updateLessonType(lessonId);
      }
    } catch (error) {
      console.error('Error adding question:', error);
      toast({
        title: 'Error adding question',
        description: 'Failed to add quiz question',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update lesson type to quiz
  const updateLessonType = async (lessonId: string) => {
    try {
      const { error } = await supabase
        .from('lessons')
        .update({ type: 'quiz' })
        .eq('id', lessonId);
        
      if (error) {
        console.error("Error updating lesson type:", error);
      }
    } catch (error) {
      console.error("Error updating lesson type:", error);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="quizTitle">Quiz Title</Label>
          <Input
            id="quizTitle"
            placeholder="Add Quiz Title - Ex (Data Analytics Basics)"
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
            className="text-sm"
          />
        </div>
        
        {isLoadingQuestions ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
            <span className="ml-2 text-gray-600">Loading quiz questions...</span>
          </div>
        ) : (
          <>
            {quizQuestions.length > 0 && (
              <QuestionList
                quizQuestions={quizQuestions}
                handleViewQuestion={handleViewQuestion}
                startEditingQuestion={startEditingQuestion}
                handleDeleteQuestion={handleDeleteQuestion}
                editingQuestionId={editingQuestionId}
                questionText={questionText}
                setQuestionText={setQuestionText}
                options={options}
                handleOptionChange={handleOptionChange}
                correctOption={correctOption}
                setCorrectOption={setCorrectOption}
                updateQuestion={updateQuestion}
                cancelEditingQuestion={cancelEditingQuestion}
                currentQuestion={currentQuestion}
                isSubmitting={isSubmitting}
                isQuizLocked={isQuizLocked}
                onToggleLock={handleToggleLock}
              />
            )}
            
            {!editingQuestionId && (
              <AddQuizQuestion
                questionText={questionText}
                setQuestionText={setQuestionText}
                options={options}
                handleOptionChange={handleOptionChange}
                correctOption={correctOption}
                setCorrectOption={setCorrectOption}
                handleAddQuestion={handleAddQuestion}
                isSubmitting={isSubmitting}
                currentQuestion={quizQuestions.length + 1}
              />
            )}
          </>
        )}
      </div>
    </Card>
  );
};

export default QuizTab;
