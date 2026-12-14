
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { Upload, File, Trash } from 'lucide-react';
import { validateFile, ALLOWED_FILE_TYPES, formatFileSize, MAX_FILE_SIZE } from '@/utils/fileUploadUtils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  selectedFile?: File | null;
  isUploading?: boolean;
  progress?: number;
  className?: string;
  label?: string;
  allowedTypes?: string[];
  maxSize?: number;
}

const FileUpload = ({
  onFileSelect,
  onFileRemove,
  selectedFile = null,
  isUploading = false,
  progress = 0,
  className = '',
  label = 'Upload File',
  allowedTypes = ALLOWED_FILE_TYPES,
  maxSize = MAX_FILE_SIZE
}: FileUploadProps) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    
    if (!file) return;
    
    const validation = validateFile(file);
    
    if (!validation.isValid) {
      toast({
        title: 'Invalid File',
        description: validation.message,
        variant: 'destructive'
      });
      return;
    }
    
    onFileSelect(file);
    setIsDragActive(false);
  }, [onFileSelect]);
  
  const { getRootProps, getInputProps } = useDropzone({ 
    onDrop,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    maxFiles: 1,
    accept: allowedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>)
  });
  
  const handleRemove = () => {
    if (onFileRemove) onFileRemove();
  };
  
  return (
    <div className={className}>
      {!selectedFile && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 transition-colors flex flex-col items-center justify-center cursor-pointer ${
            isDragActive ? 'border-purple-500 bg-purple-50' : 'border-gray-300 hover:border-purple-400'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="h-10 w-10 text-gray-400 mb-2" />
          <p className="text-sm font-medium mb-1">{label}</p>
          <p className="text-xs text-gray-500">
            Drag & drop or click to browse. Supported formats: PDF, ZIP, TXT, DOC, DOCX, JPG, PNG
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Max size: {formatFileSize(maxSize)}
          </p>
        </div>
      )}
      
      {selectedFile && (
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <File className="h-5 w-5 text-purple-600 mr-2" />
              <div>
                <p className="text-sm font-medium truncate max-w-[200px]">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            {!isUploading && (
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={handleRemove}
                className="text-red-500 hover:text-red-700 p-1 h-auto"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          {isUploading && (
            <div className="mt-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-center mt-1 text-gray-500">{progress}% uploaded</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
