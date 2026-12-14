
import { supabase } from '@/integrations/supabase/client';

export interface Resource {
  id: string;
  name: string;
  type: string;
  url?: string;
  size?: string;
  lesson_id: string;
  created_at?: string;
}

export const fetchResources = async (lessonId: string): Promise<Resource[]> => {
  try {
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching resources:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching resources:', error);
    throw error;
  }
};

export const uploadResource = async (
  lessonId: string,
  resourceName: string,
  file: File
): Promise<Resource | null> => {
  try {
    // Create a unique file name
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const path = `lessons/${lessonId}/${fileName}`;
    
    // Use the correct bucket name for lesson resources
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
    const { data: resourceData, error: dbError } = await supabase
      .from('resources')
      .insert({
        lesson_id: lessonId,
        name: resourceName,
        type: file.type,
        url: urlData.publicUrl,
        size: `${(file.size / 1024).toFixed(2)} KB`
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      throw dbError;
    }

    return resourceData;
  } catch (error) {
    console.error('Error uploading resource:', error);
    throw error;
  }
};

export const downloadResource = (url: string, fileName: string): void => {
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Error downloading resource:', error);
  }
};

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
    
    // Use the correct bucket name for lesson resources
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

export const deleteResource = async (resourceId: string, resourceUrl?: string): Promise<boolean> => {
  try {
    // If we have a URL, try to delete from storage
    if (resourceUrl) {
      try {
        // Extract the file path from the URL
        const url = new URL(resourceUrl);
        const pathSegments = url.pathname.split('/');
        const bucketName = 'lesson-resources';
        const filePath = pathSegments.slice(pathSegments.indexOf('object') + 2).join('/');
        
        // Delete from storage
        const { error: storageError } = await supabase.storage
          .from(bucketName)
          .remove([filePath]);

        if (storageError) {
          console.error('Storage deletion error:', storageError);
          // Don't throw here, continue with database deletion
        }
      } catch (urlError) {
        console.error('Error parsing URL for storage deletion:', urlError);
        // Don't throw here, continue with database deletion
      }
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('resources')
      .delete()
      .eq('id', resourceId);

    if (dbError) {
      console.error('Database deletion error:', dbError);
      throw dbError;
    }

    return true;
  } catch (error) {
    console.error('Error deleting resource:', error);
    throw error;
  }
};
