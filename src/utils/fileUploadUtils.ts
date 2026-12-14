
import { supabase } from '@/integrations/supabase/client';

// File validation constants
export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/zip',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface FileValidationResult {
  isValid: boolean;
  message: string;
}

export const validateFile = (file: File): FileValidationResult => {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      message: 'File type not supported. Please upload PDF, ZIP, TXT, DOC, DOCX, JPG, or PNG files.'
    };
  }
  
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      message: `File size must be less than ${formatFileSize(MAX_FILE_SIZE)}.`
    };
  }
  
  return {
    isValid: true,
    message: 'File is valid'
  };
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const submitAssignment = async (assignmentId: string, file: File): Promise<string> => {
  try {
    // Create a unique file name
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const path = `assignments/${assignmentId}/${fileName}`;
    
    // Use the correct bucket name for minor project documents
    const bucketName = 'minor-project-documents';
    
    console.log(`Uploading assignment file to bucket: "${bucketName}"`);
    
    // Upload file to Supabase storage
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(path);

    if (!urlData?.publicUrl) {
      throw new Error('Failed to get file URL');
    }

    // Update assignment record with submission URL
    const { error: updateError } = await supabase
      .from('minor_projects')
      .update({
        submission_url: urlData.publicUrl,
        submission_date: new Date().toISOString(),
        status: 'submitted'
      })
      .eq('id', assignmentId);

    if (updateError) {
      console.error('Database update error:', updateError);
      throw updateError;
    }

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error submitting assignment:', error);
    throw error;
  }
};

export const submitAssignmentFeedback = async (
  assignmentId: string,
  feedback: string,
  score: string
): Promise<void> => {
  try {
    const { error } = await supabase
      .from('minor_projects')
      .update({
        feedback,
        score,
        status: 'graded'
      })
      .eq('id', assignmentId);

    if (error) {
      console.error('Error updating assignment feedback:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error submitting assignment feedback:', error);
    throw error;
  }
};

// Upload file to lesson resources bucket
export const uploadLessonResource = async (
  lessonId: string,
  moduleId: string,
  weekId: string,
  resourceName: string,
  file: File
): Promise<string> => {
  try {
    // Create a unique file name
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const path = `modules/${moduleId}/weeks/${weekId}/lessons/${lessonId}/${fileName}`;
    
    // Use the lesson-resources bucket
    const bucketName = 'lesson-resources';
    
    console.log(`Uploading resource to bucket: "${bucketName}"`);
    console.log(`Upload path: ${path}`);
    
    // Upload the file
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(path);

    if (!urlData?.publicUrl) {
      throw new Error('Failed to get file URL');
    }

    // Save resource metadata to database
    const { error: dbError } = await supabase
      .from('resources')
      .insert({
        lesson_id: lessonId,
        name: resourceName,
        type: file.type,
        url: urlData.publicUrl,
        size: `${(file.size / 1024).toFixed(2)} KB`
      });

    if (dbError) {
      console.error('Database error:', dbError);
      throw dbError;
    }

    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading lesson resource:', error);
    throw error;
  }
};
