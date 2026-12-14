import { supabase } from '@/integrations/supabase/client';
import { checkColumnExists } from './databaseUtils';

/**
 * Interface for a Quiz Question
 */
export interface QuizQuestion {
  id: string;
  lesson_id: string;
  question: string;
  options: string[];
  correct_answer: number;
  order_index: number;
  explanation?: string;
  is_quiz_locked?: boolean;
}

/**
 * Ensures a value is a string array
 */
export const ensureStringArray = (value: any): string[] => {
  if (Array.isArray(value)) {
    return value.map(item => String(item));
  }
  return [];
};

/**
 * Fetches quizzes for a specific module
 * @param moduleId The module ID to fetch quizzes for
 * @returns Array of quiz data with question counts
 */
export const fetchModuleQuizzes = async (moduleId: string) => {
  if (!moduleId) return [];
  
  try {
    // First, check if we need to add the is_quiz_locked column to the lessons table
    const columnExists = await checkColumnExists('lessons', 'is_quiz_locked');
      
    // If column doesn't exist, create a simpler query without is_quiz_locked
    let quizLessonsQuery = supabase
      .from('lessons')
      .select('id, title, week_id')
      .eq('module_id', moduleId)
      .eq('type', 'quiz');
    
    // First, fetch all lessons of type 'quiz' for this module
    const { data: quizLessons, error: lessonsError } = await quizLessonsQuery;
    
    if (lessonsError) {
      console.error("Error fetching quiz lessons:", lessonsError);
      throw lessonsError;
    }
    
    if (!quizLessons || quizLessons.length === 0) {
      return [];
    }
    
    // For each quiz lesson, count the number of questions
    const quizzesWithCounts = await Promise.all(
      quizLessons.map(async (lesson) => {
        const { count, error: countError } = await supabase
          .from('quiz_questions')
          .select('*', { count: 'exact', head: true })
          .eq('lesson_id', lesson.id);
        
        if (countError) {
          console.error(`Error counting questions for lesson ${lesson.id}:`, countError);
          return {
            id: lesson.id,
            title: lesson.title,
            weekId: parseInt(lesson.week_id || '1'),
            questionCount: 0,
            isQuizLocked: false // Default value if column doesn't exist
          };
        }
        
        // If column exists, check quiz_questions for lock status
        let isQuizLocked = false;
        if (columnExists) {
          const { data: questionData, error: questionError } = await supabase
            .from('quiz_questions')
            .select('is_quiz_locked')
            .eq('lesson_id', lesson.id)
            .limit(1);
            
          if (!questionError && questionData && questionData.length > 0) {
            isQuizLocked = !!questionData[0].is_quiz_locked;
          }
        }
        
        return {
          id: lesson.id,
          title: lesson.title,
          weekId: parseInt(lesson.week_id || '1'), 
          questionCount: count || 0,
          isQuizLocked
        };
      })
    );
    
    return quizzesWithCounts;
  } catch (error) {
    console.error('Error fetching module quizzes:', error);
    return [];
  }
};

/**
 * Fetches quiz questions for a specific lesson
 */
export const fetchQuizQuestions = async (lessonId: string): Promise<QuizQuestion[]> => {
  if (!lessonId) {
    console.log("No lesson ID provided to fetchQuizQuestions");
    return [];
  }
  
  try {
    console.log(`Fetching quiz questions for lesson ${lessonId}`);
    const { data, error } = await supabase
      .from('quiz_questions')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('order_index', { ascending: true });
      
    if (error) {
      console.error("Error fetching quiz questions:", error);
      throw error;
    }
    
    console.log(`Found ${data?.length || 0} quiz questions`);
    return (data || []).map(question => ({
      ...question,
      options: ensureStringArray(question.options)
    }));
  } catch (error) {
    console.error('Error fetching quiz questions:', error);
    return [];
  }
};

/**
 * Saves a quiz question to the database
 */
export const saveQuizQuestion = async (
  question: Partial<QuizQuestion> & { lesson_id: string }
): Promise<QuizQuestion | null> => {
  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .insert({
        lesson_id: question.lesson_id,
        question: question.question,
        options: question.options,
        correct_answer: question.correct_answer,
        explanation: question.explanation,
        order_index: question.order_index || 0,
        is_quiz_locked: question.is_quiz_locked || false
      })
      .select()
      .single();
      
    if (error) {
      console.error("Error saving quiz question:", error);
      throw error;
    }
    
    return {
      ...data,
      options: ensureStringArray(data.options)
    };
  } catch (error) {
    console.error('Error saving quiz question:', error);
    return null;
  }
};

/**
 * Updates an existing quiz question in the database
 */
export const updateQuizQuestion = async (
  questionId: string,
  updates: Partial<QuizQuestion>
): Promise<QuizQuestion | null> => {
  try {
    const { data, error } = await supabase
      .from('quiz_questions')
      .update({
        question: updates.question,
        options: updates.options,
        correct_answer: updates.correct_answer,
        explanation: updates.explanation,
        order_index: updates.order_index,
        is_quiz_locked: updates.is_quiz_locked
      })
      .eq('id', questionId)
      .select()
      .single();
      
    if (error) {
      console.error("Error updating quiz question:", error);
      throw error;
    }
    
    return {
      ...data,
      options: ensureStringArray(data.options)
    };
  } catch (error) {
    console.error('Error updating quiz question:', error);
    return null;
  }
};

/**
 * Deletes a quiz question from the database
 */
export const deleteQuizQuestion = async (questionId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('quiz_questions')
      .delete()
      .eq('id', questionId);
      
    if (error) {
      console.error("Error deleting quiz question:", error);
      throw error;
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting quiz question:', error);
    return false;
  }
};

/**
 * Updates the lock status for all quiz questions in a lesson
 */
export const updateQuizLockStatus = async (
  lessonId: string,
  isLocked: boolean
): Promise<boolean> => {
  try {
    // First check if is_quiz_locked column exists in lessons table
    const columnExists = await checkColumnExists('lessons', 'is_quiz_locked');
      
    // If column exists, update it in the lessons table
    if (columnExists) {
      console.log("is_quiz_locked column exists in lessons table, updating both tables");
      
      // We'll use a "safe update" approach where we'll only include the field if it exists
      const updateData: Record<string, any> = {}; 
      updateData.is_quiz_locked = isLocked;
      
      // First update the lesson's is_quiz_locked status
      const { error: lessonError } = await supabase
        .from('lessons')
        .update(updateData)
        .eq('id', lessonId);
      
      if (lessonError) {
        console.error("Error updating lesson quiz lock status:", lessonError);
        throw lessonError;
      }
    } else {
      console.log("is_quiz_locked column doesn't exist in lessons table, updating only quiz_questions");
    }
    
    // Always update all associated quiz questions
    const { error: questionsError } = await supabase
      .from('quiz_questions')
      .update({ is_quiz_locked: isLocked })
      .eq('lesson_id', lessonId);
    
    if (questionsError) {
      console.error("Error updating quiz questions lock status:", questionsError);
      throw questionsError;
    }
    
    return true;
  } catch (error) {
    console.error('Error updating quiz lock status:', error);
    return false;
  }
};

// Function to check if a column exists in a table
// This will be used internally within this file
export async function checkIfColumnExists(tableName: string, columnName: string): Promise<boolean> {
  return await checkColumnExists(tableName, columnName);
}
