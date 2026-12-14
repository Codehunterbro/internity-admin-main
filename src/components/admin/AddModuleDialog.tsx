
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Plus, Info } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface AddModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle?: string;
  courseId?: string;
  onAddModule?: (moduleTitle: string, moduleId: string, courseId: string) => void;
}

const AddModuleDialog = ({ 
  open, 
  onOpenChange, 
  courseTitle = "Data Analytics", 
  courseId = "",
  onAddModule 
}: AddModuleDialogProps) => {
  const [moduleTitle, setModuleTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setModuleTitle('');
      setIsSubmitting(false);
    }
  }, [open]);

  const handleCreateModule = () => {
    if (!moduleTitle.trim()) return;
    
    setIsSubmitting(true);
    
    // Generate a unique ID using uuidv4
    const moduleId = uuidv4();
    
    try {
      if (onAddModule) {
        onAddModule(moduleTitle, moduleId, courseId);
      }
      
      toast({
        title: "Module created successfully",
        description: `Module "${moduleTitle}" has been added to the course.`,
      });
      
      // Reset form and close dialog
      setModuleTitle('');
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Error creating module",
        description: "There was an error creating the module. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add a New Module</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="courseTitle" className="text-right">
              Course
            </Label>
            <Input
              id="courseTitle"
              className="col-span-3 bg-gray-50"
              value={courseTitle}
              disabled
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Module Title
            </Label>
            <Input
              id="name"
              className="col-span-3"
              value={moduleTitle}
              onChange={(e) => setModuleTitle(e.target.value)}
              placeholder="ex: MODULE 3"
            />
          </div>
          <div className="pl-[30%] text-sm text-gray-500">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 mt-0.5 text-blue-500" />
              <p>This will automatically create:</p>
            </div>
            <ul className="list-disc pl-5 mt-2">
              <li>4 weeks of structured content</li>
              <li>6 days per week (Mon-Sat)</li>
              <li>Minor project at the end</li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            onClick={handleCreateModule}
            disabled={!moduleTitle.trim() || isSubmitting}
            className="bg-brand-purple hover:bg-brand-purple/90"
          >
            {isSubmitting ? (
              "Creating..."
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" /> Create Module
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddModuleDialog;
