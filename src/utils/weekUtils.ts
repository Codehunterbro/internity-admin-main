
/**
 * Utility functions for managing week-related operations
 */

/**
 * Gets the week column name based on week number (1-4)
 */
export const getWeekColumnName = (weekId: number): string => {
  return `week_${weekId}`;
};

/**
 * Gets the week title from a module based on week number
 */
export const getWeekTitle = (module: any, weekId: number): string => {
  const columnName = getWeekColumnName(weekId);
  return module[columnName] || `Week ${weekId}`;
};

/**
 * Gets a list of all week IDs (1-4)
 */
export const getAllWeekIds = (): number[] => {
  return [1, 2, 3, 4];
};

/**
 * Maps a day of the week to its order index within a week
 * @param day Day name (Monday, Tuesday, etc.)
 * @returns Order index (0-5) for the day within the week
 */
export const getDayOrderIndex = (day: string): number => {
  const dayToOrderIndex: Record<string, number> = {
    "Monday": 0,
    "Tuesday": 1,
    "Wednesday": 2,
    "Thursday": 3,
    "Friday": 4,
    "Saturday": 5,
    "Quiz": 6, // Added Quiz as a special day type
    "Assignment": 7 // Added Assignment as a special day type
  };
  
  return dayToOrderIndex[day] || 0;
};

/**
 * Calculates the overall order index for a lesson based on week and day
 * @param weekId Week number (1-4)
 * @param dayIndex Day index within the week (0-7)
 * @returns Overall order index for database storage
 */
export const calculateOrderIndex = (weekId: number, dayIndex: number): number => {
  return (weekId - 1) * 8 + dayIndex; // Updated to account for Assignment day (8 days per week)
};

/**
 * Updates the lock status for all lessons in a week
 * If no lessons exist, creates a placeholder lesson for the week
 * 
 * @param supabaseClient The Supabase client instance 
 * @param moduleId The module ID
 * @param weekId The week ID (1-4)
 * @param isLocked Whether to lock (true) or unlock (false) the week
 * @returns Promise with the result of the operation
 */
export const updateWeekLockStatus = async (
  supabaseClient: any,
  moduleId: string,
  weekId: number | string,
  isLocked: boolean
) => {
  try {
    // Convert weekId to string if it's a number
    const weekIdStr = typeof weekId === 'number' ? weekId.toString() : weekId;
    
    // First check if any lessons exist for this module and week
    const { data: existingLessons, error: checkError } = await supabaseClient
      .from('lessons')
      .select('id')
      .eq('module_id', moduleId)
      .eq('week_id', weekIdStr);
      
    if (checkError) {
      console.error('Error checking for existing lessons:', checkError);
      return { success: false, error: checkError };
    }
    
    // If no lessons exist, create a placeholder lesson to track the lock status
    if (!existingLessons || existingLessons.length === 0) {
      const weekTitle = await getWeekTitleFromModule(supabaseClient, moduleId, parseInt(weekIdStr));
      
      // Create a placeholder lesson that represents the week's lock status
      const { error: createError } = await supabaseClient
        .from('lessons')
        .insert({
          module_id: moduleId,
          week_id: weekIdStr,
          title: `${weekTitle} - Setup`,
          type: 'placeholder',
          order_index: calculateOrderIndex(parseInt(weekIdStr), 0),
          is_locked: isLocked
        });
        
      if (createError) {
        console.error('Error creating placeholder lesson:', createError);
        return { success: false, error: createError };
      }
      
      return { success: true, created: true };
    }
    
    // Update all lessons for this module and week
    const { error: updateError } = await supabaseClient
      .from('lessons')
      .update({ is_locked: isLocked })
      .eq('module_id', moduleId)
      .eq('week_id', weekIdStr);
      
    if (updateError) {
      console.error('Error updating week lock status:', updateError);
      return { success: false, error: updateError };
    }
    
    return { success: true, updated: true };
  } catch (error) {
    console.error('Error updating week lock status:', error);
    return { success: false, error };
  }
};

/**
 * Retrieves the week title from a module
 * @param supabaseClient The Supabase client instance
 * @param moduleId The module ID
 * @param weekId The week number (1-4)
 * @returns The week title
 */
export const getWeekTitleFromModule = async (
  supabaseClient: any,
  moduleId: string,
  weekId: number
): Promise<string> => {
  try {
    const columnName = getWeekColumnName(weekId);
    
    const { data, error } = await supabaseClient
      .from('modules')
      .select(columnName)
      .eq('id', moduleId)
      .single();
      
    if (error) throw error;
    
    return data[columnName] || `Week ${weekId}`;
  } catch (error) {
    console.error('Error fetching week title:', error);
    return `Week ${weekId}`;
  }
};

/**
 * Checks if any lessons in a week are locked
 * @param supabaseClient The Supabase client instance
 * @param moduleId The module ID
 * @param weekId The week ID (1-4)
 * @returns Promise with the locked status of the week
 */
export const isWeekLocked = async (
  supabaseClient: any,
  moduleId: string,
  weekId: number | string
): Promise<boolean> => {
  try {
    // Convert weekId to string if it's a number
    const weekIdStr = typeof weekId === 'number' ? weekId.toString() : weekId;
    
    // Check if any lessons for this module and week are locked
    const { data, error } = await supabaseClient
      .from('lessons')
      .select('is_locked')
      .eq('module_id', moduleId)
      .eq('week_id', weekIdStr);
      
    if (error) throw error;
    
    // If no lessons found, consider the week unlocked for admin but locked for students
    if (!data || data.length === 0) return false;
    
    // If any lesson is locked, consider the week locked
    return data.some(lesson => lesson.is_locked === true);
  } catch (error) {
    console.error('Error checking week lock status:', error);
    return false; // Default to unlocked for admin safety
  }
};

/**
 * Get all days of the week as an array
 * @returns Array of day names
 */
export const getAllDays = (): string[] => {
  return ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
};

/**
 * Fetch assignments for a specific module and week
 * @param supabaseClient The Supabase client instance
 * @param moduleId The module ID
 * @param weekId The week ID (1-4)
 * @returns Promise with the assignments
 */
export const fetchAssignmentsForWeek = async (
  supabaseClient: any,
  moduleId: string,
  weekId: number | string
) => {
  try {
    const { data, error } = await supabaseClient
      .from('student_assignments')
      .select('*')
      .eq('module_id', moduleId)
      .eq('week_id', weekId.toString());
      
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching assignments for week:', error);
    return [];
  }
};

/**
 * Create an assignment for a specific module and week
 * @param supabaseClient The Supabase client instance
 * @param assignment Assignment data
 * @returns Promise with the created assignment
 */
export const createAssignment = async (
  supabaseClient: any,
  assignment: {
    module_id: string;
    week_id: string;
    title: string;
    description?: string;
    instructions?: string;
    deadline: Date;
  }
) => {
  try {
    const { data, error } = await supabaseClient
      .from('student_assignments')
      .insert({
        ...assignment,
        status: 'not_submitted'
      })
      .select()
      .single();
      
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating assignment:', error);
    throw error;
  }
};

