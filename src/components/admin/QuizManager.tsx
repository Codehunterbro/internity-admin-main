import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Save, CheckCircle2, Trash2, Edit } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { saveQuizQuestion, deleteQuizQuestion, fetchQuizQuestions, QuizQuestion } from '@/utils/quizUtils';
import { v4 as uuidv4 } from 'uuid';

interface QuizManagerProps {
  lessonId: string;
  quizTitle: string;
  onQuizTitleChange: (title: string) => void;
  onSaveQuiz: () => void;
  isSubmitting: boolean;
}

const QuizManager = ({ 
  lessonId, 
  quizTitle, 
  onQuizTitleChange, 
  onSaveQuiz, 
  isSubmitting 
}: QuizManagerProps) => {
  const [questionText, setQuestionText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOption, setCorrectOption] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch questions when component mounts
  useEffect(() => {
    const loadQuestions = async () => {
      if (!lessonId) return;
      
      setIsLoading(true);
      try {
        console.log(`Loading questions for lesson ${lessonId}`);
        const questions = await fetchQuizQuestions(lessonId);
        console.log("Loaded questions:", questions);
        setQuizQuestions(questions);
      } catch (error) {
        console.error("Failed to load questions:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadQuestions();
  }, [lessonId]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const startEditingQuestion = (question: QuizQuestion) => {
    setEditingQuestionId(question.id);
    setQuestionText(question.question);
    setOptions(question.options && question.options.length === 4 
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

  const handleAddQuestion = async () => {
    if (!questionText.trim() || options.some(opt => !opt.trim()) || !correctOption) {
      toast({
        title: "Question information required",
        description: "Please enter a question, all four options, and select a correct answer",
        variant: "destructive"
      });
      return;
    }
    
    try {
      const correctAnswerIndex = ['A', 'B', 'C', 'D'].indexOf(correctOption);
      
      const newQuestion: QuizQuestion = {
        id: uuidv4(),
        lesson_id: lessonId,
        question: questionText,
        options: options,
        correct_answer: correctAnswerIndex,
        order_index: quizQuestions.length
      };
      
      console.log("Adding new question:", newQuestion);
      const savedQuestion = await saveQuizQuestion(newQuestion);
      
      if (savedQuestion) {
        setQuizQuestions([...quizQuestions, savedQuestion]);
        
        // Reset form for next question
        setQuestionText('');
        setOptions(['', '', '', '']);
        setCorrectOption('');
        
        toast({
          title: "Question added",
          description: `Question has been added to the quiz`,
        });
      }
    } catch (error) {
      console.error('Error adding question:', error);
      toast({
        title: 'Error adding question',
        description: 'Failed to add question to quiz',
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
      const correctAnswerIndex = ['A', 'B', 'C', 'D'].indexOf(correctOption);
      
      const question = quizQuestions.find(q => q.id === questionId);
      if (!question) return;
      
      const updatedQuestion: QuizQuestion = {
        ...question,
        question: questionText,
        options: options,
        correct_answer: correctAnswerIndex,
      };
      
      console.log("Updating question:", updatedQuestion);
      const savedQuestion = await saveQuizQuestion(updatedQuestion);
      
      if (savedQuestion) {
        setQuizQuestions(quizQuestions.map(q => q.id === questionId ? savedQuestion : q));
        cancelEditingQuestion();
        
        toast({
          title: "Question updated",
          description: "Quiz question has been updated successfully",
        });
      }
    } catch (error) {
      console.error('Error updating question:', error);
      toast({
        title: 'Error updating question',
        description: 'Failed to update quiz question',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      console.log("Deleting question:", questionId);
      const success = await deleteQuizQuestion(questionId);
      
      if (success) {
        setQuizQuestions(quizQuestions.filter(q => q.id !== questionId));
        
        toast({
          title: "Question deleted",
          description: "The quiz question has been removed",
        });
      }
    } catch (error) {
      console.error('Error deleting question:', error);
      toast({
        title: 'Error deleting question',
        description: 'Failed to delete quiz question',
        variant: 'destructive',
      });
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
            onChange={(e) => onQuizTitleChange(e.target.value)}
            className="text-sm"
          />
        </div>
        
        {quizQuestions.length > 0 && (
          <div className="space-y-3 mb-6">
            <h4 className="font-medium">Existing Questions</h4>
            {quizQuestions.map((question, index) => (
              <div key={question.id} className="bg-gray-50 p-3 rounded-md">
                <div className="flex justify-between">
                  <span className="font-medium">Question {index + 1}</span>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 p-0 text-blue-500"
                      onClick={() => startEditingQuestion(question)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 p-0 text-red-500"
                      onClick={() => handleDeleteQuestion(question.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="mt-1 text-sm">{question.question}</p>
                {!editingQuestionId || editingQuestionId !== question.id ? (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {question.options && question.options.map((option, optIndex) => (
                      <div 
                        key={optIndex} 
                        className={`text-xs p-1 rounded ${
                          question.correct_answer === optIndex ? 'bg-green-100 border border-green-300' : 'bg-gray-100'
                        }`}
                      >
                        <span className="font-bold">{['A', 'B', 'C', 'D'][optIndex]}:</span> {option}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <Input
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="Enter question"
                      className="mb-3"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-3">
                        {options.map((option, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Label className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">{['A', 'B', 'C', 'D'][idx]}</Label>
                            <Input
                              value={option}
                              onChange={(e) => handleOptionChange(idx, e.target.value)}
                              placeholder={`Option ${['A', 'B', 'C', 'D'][idx]}`}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="bg-gray-100 p-4 rounded-lg">
                        <p className="mb-4 text-sm font-medium">Select Correct Option</p>
                        <div className="grid grid-cols-2 gap-2">
                          {['A', 'B', 'C', 'D'].map((option) => (
                            <button
                              key={option}
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                correctOption === option ? 'bg-purple-500 text-white' : 'bg-gray-200'
                              }`}
                              onClick={() => setCorrectOption(option)}
                              type="button"
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="outline" 
                        onClick={cancelEditingQuestion}
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={() => updateQuestion(question.id)}
                        className="bg-purple-500 hover:bg-purple-600"
                        disabled={isSubmitting}
                      >
                        Update Question
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        {!editingQuestionId && (
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-500 mb-3">
              Add New Question
            </div>
            
            <div className="space-y-3">
              <Label htmlFor="questionText">Question</Label>
              <Input
                id="questionText"
                placeholder="Add Quiz Question"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                className="text-sm"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Label className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">A</Label>
                  <Input
                    placeholder="Add Option"
                    value={options[0]}
                    onChange={(e) => handleOptionChange(0, e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">B</Label>
                  <Input
                    placeholder="Add Option"
                    value={options[1]}
                    onChange={(e) => handleOptionChange(1, e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">C</Label>
                  <Input
                    placeholder="Add Option"
                    value={options[2]}
                    onChange={(e) => handleOptionChange(2, e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Label className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">D</Label>
                  <Input
                    placeholder="Add Option"
                    value={options[3]}
                    onChange={(e) => handleOptionChange(3, e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
              
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="mb-4 text-sm font-medium">Select Correct Option</p>
                <div className="grid grid-cols-2 gap-2">
                  {['A', 'B', 'C', 'D'].map((option) => (
                    <button
                      key={option}
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        correctOption === option ? 'bg-purple-500 text-white' : 'bg-gray-200'
                      }`}
                      onClick={() => setCorrectOption(option)}
                      type="button"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button 
                onClick={handleAddQuestion}
                className="bg-purple-500 hover:bg-purple-600"
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4 mr-2" /> Add Question
              </Button>
            </div>
          </div>
        )}
        
        <div className="flex justify-end mt-4">
          <Button 
            className="bg-purple-500 hover:bg-purple-600"
            onClick={onSaveQuiz}
            disabled={isSubmitting || !!editingQuestionId}
          >
            <Save className="h-4 w-4 mr-2" /> 
            {isSubmitting ? "Saving..." : "Save Quiz"}
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default QuizManager;
