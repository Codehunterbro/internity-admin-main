
import { supabase } from '@/integrations/supabase/client';

/**
 * Check if a column exists in a table
 */
export async function checkColumnExists(tableName: string, columnName: string): Promise<boolean> {
  try {
    console.log(`Checking if column ${columnName} exists in table ${tableName}`);
    // Use the function we defined in SQL to check if the column exists
    const { data, error } = await supabase.rpc('check_column_exists', {
      table_name: tableName,
      column_name: columnName
    });
    
    if (error) {
      console.error("Error checking if column exists:", error);
      // If there's an error, we'll assume the column doesn't exist
      return false;
    }
    
    return !!data;
  } catch (error) {
    console.error(`Error checking if column ${columnName} exists in table ${tableName}:`, error);
    return false;
  }
}

/**
 * Retrieve a lesson by its ID
 */
export async function getLesson(lessonId: string) {
  try {
    if (!lessonId) {
      console.log("No lesson ID provided");
      return null;
    }
    
    console.log(`Retrieving lesson with ID: ${lessonId}`);
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', lessonId)
      .maybeSingle();
    
    if (error) {
      console.error("Error retrieving lesson:", error);
      throw error;
    }
    
    return data;
  } catch (error) {
    console.error(`Error retrieving lesson with ID ${lessonId}:`, error);
    return null;
  }
}

/**
 * Get lessons for a specific module, week, and day
 */
export async function getDayLesson(moduleId: string, weekId: string, day: string) {
  try {
    if (!moduleId || !weekId || !day) {
      console.log("Missing required params:", { moduleId, weekId, day });
      return null;
    }
    
    console.log(`Looking for lesson with module: ${moduleId}, week: ${weekId}, day: ${day}`);
    
    // Handle multiple results by sorting and taking the first one
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('module_id', moduleId)
      .eq('week_id', weekId)
      .ilike('title', `%${day}%`)
      .order('created_at', { ascending: false })
      .maybeSingle();
    
    if (error && error.code !== 'PGRST116') {
      // PGRST116 is "Results contain 2 rows, expected 1 row"
      console.error("Error fetching lesson:", error);
      throw error;
    }
    
    // If we got multiple results, fetch them again and take the first one
    if (error && error.code === 'PGRST116') {
      console.log("Multiple lessons found, selecting the first one");
      
      const { data: multipleData, error: multipleError } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', moduleId)
        .eq('week_id', weekId)
        .ilike('title', `%${day}%`)
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (multipleError) {
        console.error("Error fetching lesson with limit:", multipleError);
        throw multipleError;
      }
      
      return multipleData && multipleData.length > 0 ? multipleData[0] : null;
    }
    
    return data;
  } catch (error) {
    console.error('Error getting day lesson:', error);
    return null;
  }
}
