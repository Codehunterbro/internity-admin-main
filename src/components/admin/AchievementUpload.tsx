
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

interface AchievementUploadProps {
  studentId: string;
  onAchievementAdded: () => void;
}

const AchievementUpload = ({ studentId, onAchievementAdded }: AchievementUploadProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type (images and PDFs only)
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please select an image (JPEG, PNG, GIF, WebP) or PDF file');
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!title.trim()) {
      toast.error('Please enter an achievement title');
      return;
    }

    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);

    try {
      // Create unique file path
      const timestamp = Date.now();
      const fileExtension = selectedFile.name.split('.').pop() || '';
      const sanitizedFileName = selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `${timestamp}-${sanitizedFileName}`;
      const filePath = `${studentId}/${fileName}`;

      console.log('Starting file upload to path:', filePath);

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('student-achievements')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        toast.error(`Failed to upload file: ${uploadError.message}`);
        return;
      }

      console.log('File uploaded successfully:', uploadData);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('student-achievements')
        .getPublicUrl(filePath);

      console.log('Generated public URL:', urlData.publicUrl);

      // Get current user for uploaded_by field
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('Error getting current user:', userError);
        // Continue without uploaded_by if user can't be determined
      }

      // Prepare achievement data
      const achievementData = {
        user_id: studentId,
        title: title.trim(),
        description: description.trim() || null,
        attachment_url: urlData.publicUrl,
        file_type: selectedFile.type,
        file_size: formatFileSize(selectedFile.size),
        uploaded_by: user?.id || null
      };

      console.log('Inserting achievement data:', achievementData);

      // Save achievement metadata to database
      const { data: insertData, error: dbError } = await supabase
        .from('student_achievements')
        .insert(achievementData)
        .select();

      if (dbError) {
        console.error('Database insert error:', dbError);
        
        // If database insert fails, clean up the uploaded file
        try {
          await supabase.storage
            .from('student-achievements')
            .remove([filePath]);
          console.log('Cleaned up uploaded file after database error');
        } catch (cleanupError) {
          console.error('Failed to cleanup file:', cleanupError);
        }
        
        toast.error(`Failed to save achievement: ${dbError.message}`);
        return;
      }

      console.log('Achievement saved successfully:', insertData);

      toast.success('Achievement uploaded successfully!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setIsOpen(false);
      
      // Trigger refresh
      onAchievementAdded();
      
    } catch (error) {
      console.error('Unexpected error during upload:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSelectedFile(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        resetForm();
      }
    }}>
      <DialogTrigger asChild>
        <Button className="bg-brand-purple hover:bg-brand-purple/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Achievement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Student Achievement</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="achievement-title">Achievement Title *</Label>
            <Input
              id="achievement-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter achievement title"
              className="mt-1"
              disabled={isUploading}
            />
          </div>
          
          <div>
            <Label htmlFor="achievement-description">Description</Label>
            <Textarea
              id="achievement-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter achievement description (optional)"
              className="mt-1 min-h-[80px]"
              disabled={isUploading}
            />
          </div>

          <div>
            <Label htmlFor="achievement-file">Upload File *</Label>
            <div className="mt-1">
              {!selectedFile ? (
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <div className="text-sm text-gray-600 mb-2">
                    Click to upload or drag and drop
                  </div>
                  <div className="text-xs text-gray-500">
                    Images (JPEG, PNG, GIF, WebP) or PDF files up to 10MB
                  </div>
                  <input
                    id="achievement-file"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isUploading}
                  />
                </div>
              ) : (
                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="text-sm font-medium truncate">{selectedFile.name}</div>
                      <div className="text-xs text-gray-500">
                        ({formatFileSize(selectedFile.size)})
                      </div>
                    </div>
                    {!isUploading && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={removeFile}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={isUploading || !title.trim() || !selectedFile}
              className="bg-brand-purple hover:bg-brand-purple/90"
            >
              {isUploading ? 'Uploading...' : 'Upload Achievement'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AchievementUpload;
