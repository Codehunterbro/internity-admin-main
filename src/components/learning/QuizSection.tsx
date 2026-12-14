
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { fetchQuizQuestions, QuizQuestion } from '@/utils/quizUtils';
import { Json } from '@/integrations/supabase/types';

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string | null;
}

interface QuizSectionProps {
  lessonId: number | string;
  onComplete: (score: number) => void;
  completed: boolean;
}

// Type to handle data coming directly from Supabase
interface DbQuizQuestion {
  id: string;
  question: string;
  options: Json;
  correct_answer: number;
  lesson_id: string;
  created_at: string;
  explanation?: string | null;
  order_index: number;
}

const QuizSection: React.FC<QuizSectionProps> = ({ lessonId, onComplete, completed }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizFinished, setQuizFinished] = useState(completed);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const getQuizQuestions = async () => {
      setIsLoading(true);
      try {
        console.log(`Fetching quiz questions for lesson ${lessonId}`);
        const fetchedQuestions = await fetchQuizQuestions(lessonId.toString()); // Convert to string
        
        console.log("Fetched quiz questions:", fetchedQuestions);
        
        if (fetchedQuestions && fetchedQuestions.length > 0) {
          setQuestions(fetchedQuestions);
        } else {
          // If no questions found, use fallback questions based on lesson ID
          console.log("No questions found, using fallback");
          const lessonIdNum = typeof lessonId === 'string' ? parseInt(lessonId) : lessonId;
          setQuestions(quizQuestions[lessonIdNum] || quizQuestions.defaultQuestions);
        }
      } catch (error) {
        console.error('Error fetching quiz questions:', error);
        toast({
          title: 'Error loading quiz',
          description: 'Could not load quiz questions. Using fallback questions instead.',
          variant: 'destructive',
        });
        // Fallback to mock data on error
        const lessonIdNum = typeof lessonId === 'string' ? parseInt(lessonId) : lessonId;
        setQuestions(quizQuestions[lessonIdNum] || quizQuestions.defaultQuestions);
      } finally {
        setIsLoading(false);
      }
    };
    
    // Reset state when lessonId changes
    setScore(0);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setQuizFinished(completed);
    
    getQuizQuestions();
  }, [lessonId, completed]);

  const handleOptionSelect = (optionIndex: number) => {
    if (showAnswer) return; // Prevent changing after showing answer
    setSelectedOption(optionIndex);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    
    setShowAnswer(true);
    if (selectedOption === questions[currentQuestionIndex].correct_answer) {
      setScore(score + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex === questions.length - 1) {
      setQuizFinished(true);
      onComplete(score + (selectedOption === questions[currentQuestionIndex].correct_answer ? 1 : 0));
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setShowAnswer(false);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setScore(0);
    setQuizFinished(false);
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading quiz questions...</div>;
  }

  if (questions.length === 0) {
    return <div className="text-center py-8">No questions available for this quiz.</div>;
  }

  if (quizFinished) {
    const finalScore = score + (selectedOption === questions[currentQuestionIndex].correct_answer && !completed ? 1 : 0);
    const percentage = Math.round((finalScore / questions.length) * 100);
    
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center p-4 bg-green-100 rounded-full">
            <CheckCircle className="h-12 w-12 text-green-500" />
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-2">Quiz Completed!</h2>
        <p className="text-gray-600 mb-6">
          You scored {finalScore} out of {questions.length} ({percentage}%)
        </p>
        
        <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
          <div 
            className="bg-green-500 h-4 rounded-full" 
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        
        <div className="flex justify-center gap-4">
          <Button variant="outline" onClick={handleRestartQuiz}>
            Restart Quiz
          </Button>
          <Button onClick={() => window.history.back()}>
            Back to Lessons
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  
  // Ensure currentQuestion exists before rendering
  if (!currentQuestion) {
    return <div className="text-center py-8">Question data is invalid. Please try again.</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-4">Lesson Quiz</h2>
        <div className="flex items-center mb-4">
          <span className="text-sm font-medium">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <div className="flex-1 mx-4">
            <div className="h-2 bg-gray-200 rounded-full">
              <div 
                className="h-full bg-blue-500 rounded-full" 
                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
          <span className="text-sm font-medium">
            Score: {score}/{currentQuestionIndex}
          </span>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-medium mb-4">{currentQuestion.question}</h3>
        <div className="space-y-3">
          {currentQuestion.options && currentQuestion.options.map((option, index) => (
            <div 
              key={index}
              onClick={() => handleOptionSelect(index)}
              className={`p-3 border rounded-md cursor-pointer transition-colors ${
                selectedOption === index 
                  ? showAnswer 
                    ? index === currentQuestion.correct_answer 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-red-500 bg-red-50'
                    : 'border-blue-500 bg-blue-50'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center">
                <div className={`flex-shrink-0 w-5 h-5 mr-2 rounded-full border ${
                  selectedOption === index 
                    ? showAnswer 
                      ? index === currentQuestion.correct_answer 
                        ? 'border-green-500' 
                        : 'border-red-500'
                      : 'border-blue-500'
                    : 'border-gray-300'
                } flex items-center justify-center`}>
                  {showAnswer && index === currentQuestion.correct_answer && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                  {showAnswer && selectedOption === index && index !== currentQuestion.correct_answer && (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                  )}
                </div>
                <span>{option}</span>
              </div>
            </div>
          ))}
        </div>
        
        {showAnswer && currentQuestion.explanation && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm font-medium text-blue-800">Explanation:</p>
            <p className="text-sm text-blue-700">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        {!showAnswer ? (
          <Button 
            onClick={handleCheckAnswer}
            disabled={selectedOption === null}
            className="w-full"
          >
            Check Answer
          </Button>
        ) : (
          <Button 
            onClick={handleNextQuestion}
            className="w-full"
          >
            {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          </Button>
        )}
      </div>
    </div>
  );
};

// Mock quiz questions as fallback if database load fails
const quizQuestions: Record<number, QuizQuestion[]> & { defaultQuestions: QuizQuestion[] } = {
  101: [
    {
      id: "1",
      lesson_id: "101",
      question: "What does HTML stand for?",
      options: [
        "Hyper Text Markup Language",
        "High Tech Modern Language",
        "Hyperlink Text Management Language",
        "Home Tool Markup Language"
      ],
      correct_answer: 0,
      order_index: 0
    },
    {
      id: "2",
      lesson_id: "101",
      question: "Which HTML tag is used to define an internal style sheet?",
      options: [
        "<css>",
        "<script>",
        "<style>",
        "<link>"
      ],
      correct_answer: 2,
      order_index: 1
    },
    {
      id: "3",
      lesson_id: "101",
      question: "Which HTML attribute is used to define inline styles?",
      options: [
        "font",
        "class",
        "styles",
        "style"
      ],
      correct_answer: 3,
      order_index: 2
    },
    {
      id: "4",
      lesson_id: "101",
      question: "Which is the correct HTML element for the largest heading?",
      options: [
        "<heading>",
        "<h6>",
        "<head>",
        "<h1>"
      ],
      correct_answer: 3,
      order_index: 3
    },
    {
      id: "5",
      lesson_id: "101",
      question: "What is the correct HTML element for inserting a line break?",
      options: [
        "<lb>",
        "<break>",
        "<br>",
        "<newline>"
      ],
      correct_answer: 2,
      order_index: 4
    }
  ],
  102: [
    {
      id: "1",
      lesson_id: "102",
      question: "What does CSS stand for?",
      options: [
        "Creative Style Sheets",
        "Cascading Style Sheets",
        "Computer Style Sheets",
        "Colorful Style Sheets"
      ],
      correct_answer: 1,
      order_index: 0
    },
    {
      id: "2",
      lesson_id: "102",
      question: "Which property is used to change the background color?",
      options: [
        "color",
        "bgcolor",
        "background-color",
        "background"
      ],
      correct_answer: 2,
      order_index: 1
    },
    {
      id: "3",
      lesson_id: "102",
      question: "Which CSS property controls the text size?",
      options: [
        "text-size",
        "font-style",
        "text-style",
        "font-size"
      ],
      correct_answer: 3,
      order_index: 2
    },
    {
      id: "4",
      lesson_id: "102",
      question: "How do you select an element with id 'demo'?",
      options: [
        ".demo",
        "*demo",
        "#demo",
        "demo"
      ],
      correct_answer: 2,
      order_index: 3
    },
    {
      id: "5",
      lesson_id: "102",
      question: "How do you select all p elements inside a div element?",
      options: [
        "div p",
        "div.p",
        "div + p",
        "p"
      ],
      correct_answer: 0,
      order_index: 4
    }
  ],
  // Default questions if the lesson doesn't have specific ones
  defaultQuestions: [
    {
      id: "1",
      lesson_id: "default",
      question: "Which language runs in web browsers?",
      options: [
        "Java",
        "C",
        "Python",
        "JavaScript"
      ],
      correct_answer: 3,
      order_index: 0
    },
    {
      id: "2",
      lesson_id: "default",
      question: "What does API stand for?",
      options: [
        "Application Programming Interface",
        "Application Process Integration",
        "Automated Programming Interface",
        "Application Protocol Interface"
      ],
      correct_answer: 0,
      order_index: 1
    },
    {
      id: "3",
      lesson_id: "default",
      question: "Which of these is NOT a JavaScript framework?",
      options: [
        "React",
        "Angular",
        "Django",
        "Vue"
      ],
      correct_answer: 2,
      order_index: 2
    },
    {
      id: "4",
      lesson_id: "default",
      question: "What is the correct syntax for referring to an external script called 'script.js'?",
      options: [
        "<script src='script.js'>",
        "<script href='script.js'>",
        "<script name='script.js'>",
        "<script file='script.js'>"
      ],
      correct_answer: 0,
      order_index: 3
    },
    {
      id: "5",
      lesson_id: "default",
      question: "How can you add a comment in JavaScript?",
      options: [
        "<!-- This is a comment -->",
        "// This is a comment",
        "/* This is a comment */",
        "Both B and C"
      ],
      correct_answer: 3,
      order_index: 4
    }
  ]
};

export default QuizSection;
