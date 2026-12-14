
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Trash2 } from 'lucide-react';
import { QuizQuestion as QuizQuestionType } from '@/utils/quizUtils';

interface QuizQuestionProps {
  question: QuizQuestionType;
  index: number;
  onEdit: (question: QuizQuestionType) => void;
  onDelete: (questionId: string) => void;
  editingQuestionId: string | null;
  questionText: string;
  setQuestionText: (text: string) => void;
  options: string[];
  handleOptionChange: (index: number, value: string) => void;
  correctOption: string;
  setCorrectOption: (option: string) => void;
  updateQuestion: (questionId: string) => Promise<void>;
  cancelEditingQuestion: () => void;
  isSubmitting: boolean;
}

const QuizQuestion = ({
  question,
  index,
  onEdit,
  onDelete,
  editingQuestionId,
  questionText,
  setQuestionText,
  options,
  handleOptionChange,
  correctOption,
  setCorrectOption,
  updateQuestion,
  cancelEditingQuestion,
  isSubmitting
}: QuizQuestionProps) => {
  if (!editingQuestionId || editingQuestionId !== question.id) {
    return (
      <div className="bg-gray-50 p-3 rounded-md">
        <div className="flex justify-between">
          <span className="font-medium">Question {index + 1}</span>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 p-0 text-blue-500"
              onClick={() => onEdit(question)}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 p-0 text-red-500"
              onClick={() => onDelete(question.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <p className="mt-1 text-sm">{question.question}</p>
        
        <div className="mt-2 grid grid-cols-2 gap-2">
          {question.options && question.options.map((option: string, optIndex: number) => (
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
      </div>
    );
  } else {
    return (
      <div className="bg-gray-50 p-3 rounded-md">
        <div className="flex justify-between">
          <span className="font-medium">Question {index + 1}</span>
        </div>
        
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
      </div>
    );
  }
};

export default QuizQuestion;
