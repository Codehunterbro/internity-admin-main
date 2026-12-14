
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';

interface AddQuizQuestionProps {
  questionText: string;
  setQuestionText: (text: string) => void;
  options: string[];
  handleOptionChange: (index: number, value: string) => void;
  correctOption: string;
  setCorrectOption: (option: string) => void;
  handleAddQuestion: () => Promise<void>;
  isSubmitting: boolean;
  currentQuestion: number;
}

const AddQuizQuestion = ({
  questionText,
  setQuestionText,
  options,
  handleOptionChange,
  correctOption,
  setCorrectOption,
  handleAddQuestion,
  isSubmitting,
  currentQuestion
}: AddQuizQuestionProps) => {
  const areAllFieldsFilled = () => {
    return (
      questionText.trim() !== '' &&
      options.every(option => option.trim() !== '') &&
      correctOption !== ''
    );
  };

  return (
    <div className="bg-gray-50 p-4 rounded-md">
      <div className="text-sm text-gray-500 mb-3 flex justify-between items-center">
        <span>Add New Question #{currentQuestion}</span>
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
          onClick={() => handleAddQuestion()}
          className="bg-purple-500 hover:bg-purple-600"
          disabled={isSubmitting || !areAllFieldsFilled()}
        >
          <Plus className="h-4 w-4 mr-2" /> Add Question
        </Button>
      </div>
    </div>
  );
};

export default AddQuizQuestion;
