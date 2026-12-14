import { useState } from 'react';
import { useForm } from 'react-hook-form';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Plus, X, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { v4 as uuidv4 } from 'uuid';
const categories = ["Web Development", "Mobile Development", "UI/UX Design", "Data Science", "Machine Learning", "DevOps", "Cloud Computing", "Cybersecurity", "Blockchain", "Game Development"];

// Form validation schema
const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  shortDescription: z.string().min(1, "Short description is required"),
  longDescription: z.string().min(1, "Detailed description is required"),
  price: z.string().refine(val => !isNaN(Number(val)), {
    message: "Price must be a number"
  }),
  duration: z.string().refine(val => !isNaN(Number(val)), {
    message: "Duration must be a number"
  }),
  category: z.string().min(1, "Category is required"),
  instructorName: z.string().min(1, "Instructor name is required"),
  instructorRole: z.string().min(1, "Instructor role is required"),
  instructorBio: z.string().min(1, "Instructor bio is required"),
  lastUpdated: z.string().min(1, "Last updated date is required"),
  language: z.string().min(1, "Language is required")
});

// Define the curriculum structure types explicitly
interface CurriculumLesson {
  title: string;
}
interface CurriculumSection {
  title: string;
  lessons: CurriculumLesson[];
}

// Updated default curriculum sections with lessons (title only)
const defaultCurriculum: CurriculumSection[] = [{
  title: "Introduction",
  lessons: [{
    title: "Course Overview"
  }, {
    title: "Setting Up Your Environment"
  }]
}];

// Default course features
const defaultFeatures = ["24/7 access to course materials", "Certificate upon completion", "Personal mentor support"];
const NewCourse = () => {
  const navigate = useNavigate();
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumSection[]>(defaultCurriculum);
  const [features, setFeatures] = useState(defaultFeatures);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [requirements, setRequirements] = useState<string[]>(['Basic knowledge of programming', 'Computer with internet connection']);
  const [requirementInput, setRequirementInput] = useState('');
  const [learningObjectives, setLearningObjectives] = useState<string[]>(['Understand core concepts', 'Build real-world projects']);
  const [learningObjectiveInput, setLearningObjectiveInput] = useState('');
  const [weeks, setWeeks] = useState<Array<{
    id: string;
    title: string;
  }>>([{
    id: uuidv4(),
    title: "Week 1"
  }]);
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      shortDescription: '',
      longDescription: '',
      price: '',
      duration: '',
      category: '',
      instructorName: '',
      instructorRole: '',
      instructorBio: '',
      lastUpdated: new Date().toISOString().split('T')[0],
      language: 'English'
    }
  });
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        // 2MB limit
        toast({
          title: "File too large",
          description: "Thumbnail image should be less than 2MB",
          variant: "destructive"
        });
        return;
      }
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle adding tags
  const handleAddTag = () => {
    if (tagInput && !tags.includes(tagInput)) {
      setTags([...tags, tagInput]);
      setTagInput('');
    }
  };

  // Handle removing tags
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Handle adding requirements
  const handleAddRequirement = () => {
    if (requirementInput && !requirements.includes(requirementInput)) {
      setRequirements([...requirements, requirementInput]);
      setRequirementInput('');
    }
  };

  // Handle removing requirements
  const handleRemoveRequirement = (reqToRemove: string) => {
    setRequirements(requirements.filter(req => req !== reqToRemove));
  };

  // Handle adding learning objectives
  const handleAddLearningObjective = () => {
    if (learningObjectiveInput && !learningObjectives.includes(learningObjectiveInput)) {
      setLearningObjectives([...learningObjectives, learningObjectiveInput]);
      setLearningObjectiveInput('');
    }
  };

  // Handle removing learning objectives
  const handleRemoveLearningObjective = (objToRemove: string) => {
    setLearningObjectives(learningObjectives.filter(obj => obj !== objToRemove));
  };

  // Handle adding curriculum sections
  const handleAddSection = () => {
    setCurriculum([...curriculum, {
      title: "New Section",
      lessons: [{
        title: "New Lesson"
      }]
    }]);
  };

  // Handle updating section title
  const handleSectionTitleChange = (index: number, title: string) => {
    const newCurriculum = [...curriculum];
    newCurriculum[index].title = title;
    setCurriculum(newCurriculum);
  };

  // Handle adding lessons to a section
  const handleAddLesson = (sectionIndex: number) => {
    const newCurriculum = [...curriculum];
    newCurriculum[sectionIndex].lessons.push({
      title: "New Lesson"
    });
    setCurriculum(newCurriculum);
  };

  // Handle updating lesson details - simplified to only use title
  const handleLessonChange = (sectionIndex: number, lessonIndex: number, value: string) => {
    const newCurriculum = [...curriculum];
    newCurriculum[sectionIndex].lessons[lessonIndex].title = value;
    setCurriculum(newCurriculum);
  };

  // Handle removing a lesson
  const handleRemoveLesson = (sectionIndex: number, lessonIndex: number) => {
    const newCurriculum = [...curriculum];
    newCurriculum[sectionIndex].lessons.splice(lessonIndex, 1);
    setCurriculum(newCurriculum);
  };

  // Handle removing a section
  const handleRemoveSection = (sectionIndex: number) => {
    const newCurriculum = [...curriculum];
    newCurriculum.splice(sectionIndex, 1);
    setCurriculum(newCurriculum);
  };

  // Handle adding course features
  const handleAddFeature = () => {
    setFeatures([...features, "New feature"]);
  };

  // Handle updating features
  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...features];
    newFeatures[index] = value;
    setFeatures(newFeatures);
  };

  // Handle removing a feature
  const handleRemoveFeature = (index: number) => {
    const newFeatures = [...features];
    newFeatures.splice(index, 1);
    setFeatures(newFeatures);
  };

  // Add a new week
  const handleAddWeek = () => {
    const weekNumber = weeks.length + 1;
    setWeeks([...weeks, {
      id: uuidv4(),
      title: `Week ${weekNumber}`
    }]);
  };

  // Update week title
  const handleWeekTitleChange = (index: number, title: string) => {
    const newWeeks = [...weeks];
    newWeeks[index].title = title;
    setWeeks(newWeeks);
  };

  // Remove a week
  const handleRemoveWeek = (index: number) => {
    const newWeeks = [...weeks];
    newWeeks.splice(index, 1);
    setWeeks(newWeeks);
  };
  const onSubmit = async data => {
    try {
      setIsSubmitting(true);

      // Generate a unique course ID
      const courseId = uuidv4();

      // Handle image uploads
      let thumbnailUrl = '';
      if (thumbnailFile) {
        const fileName = `${courseId}-thumbnail-${Date.now()}`;
        const {
          data: uploadData,
          error: uploadError
        } = await supabase.storage.from('course-images').upload(fileName, thumbnailFile);
        if (uploadError) {
          throw new Error(`Error uploading thumbnail: ${uploadError.message}`);
        }
        const {
          data: publicUrlData
        } = supabase.storage.from('course-images').getPublicUrl(fileName);
        thumbnailUrl = publicUrlData.publicUrl;
      }

      // Calculate total number of lessons for stats
      const totalLessons = curriculum.reduce((total, section) => total + section.lessons.length, 0);

      // Format curriculum as JSON for the course_curriculum column - simplifying to just title
      const curriculumJson = {};
      curriculum.forEach(section => {
        curriculumJson[section.title] = section.lessons.map(lesson => ({
          title: lesson.title
        }));
      });

      // Create course in database with the new fields
      const {
        error: courseError
      } = await supabase.from('courses').insert({
        id: courseId,
        title: data.title,
        description: data.shortDescription,
        short_description: data.shortDescription,
        long_description: data.longDescription,
        price: parseInt(data.price),
        price_inr: parseInt(data.price),
        currency: '₹',
        duration: data.duration,
        category: data.category,
        image: thumbnailUrl || null,
        instructor: data.instructorName,
        instructor_role: data.instructorRole,
        instructor_bio: data.instructorBio,
        students: 0,
        created_at: new Date().toISOString(),
        tags: tags,
        requirements: requirements,
        learning_objectives: learningObjectives,
        curriculum_summary: `${curriculum.length} sections • ${totalLessons} lessons`,
        rating: 4.5,
        course_curriculum: curriculumJson,
        course_features: features,
        metadata: JSON.stringify({
          language: data.language,
          lastUpdated: data.lastUpdated,
          totalLessons: totalLessons,
          totalSections: curriculum.length
        })
      });
      if (courseError) throw courseError;

      // Create the required initial module structure with week information
      const {
        error: moduleError
      } = await supabase.from('modules').insert({
        course_id: courseId,
        title: "Module 1: Introduction",
        description: `Introduction module for ${data.title}`,
        order_index: 0,
        week_1: "Week 1",
        week_2: "Week 2",
        week_3: "Week 3",
        week_4: "Week 4"
      });
      if (moduleError) throw moduleError;

      // Show success toast
      toast({
        title: "Course created successfully",
        description: "You are being redirected to the module creation page."
      });

      // Redirect to modules page for this course
      navigate(`/admin/courses/${courseId}/modules`);
    } catch (error) {
      console.error("Error creating course:", error);
      toast({
        title: "Error creating course",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return <AdminLayout>
      <div className="p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold">Create New Course</h1>
          <p className="text-gray-500">Fill in the details to create a new course</p>
        </header>

        <Card className="p-6 max-w-5xl">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Course Information */}
              <div className="border-b pb-6">
                <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-6 md:col-span-2">
                    <FormField control={form.control} name="title" render={({
                    field
                  }) => <FormItem>
                          <FormLabel>Course Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Web Development Fundamentals" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>} />
                    
                    <FormField control={form.control} name="shortDescription" render={({
                    field
                  }) => <FormItem>
                          <FormLabel>Short Description (for listings)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="A brief description of the course (displayed in course listings)" rows={2} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>} />

                    <FormField control={form.control} name="longDescription" render={({
                    field
                  }) => <FormItem>
                          <FormLabel>Detailed Description (for course page)</FormLabel>
                          <FormControl>
                            <Textarea placeholder="A more detailed description of what students will learn in the course" rows={4} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>} />
                  </div>
                  
                  <div>
                    <Label>Course Thumbnail Image</Label>
                    <div className="mt-2 border-2 border-dashed rounded-lg p-6 text-center">
                      {thumbnailPreview ? <div className="relative">
                          <img src={thumbnailPreview} alt="Thumbnail preview" className="mx-auto h-32 object-contain" />
                          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setThumbnailPreview(null)}>
                            Remove
                          </Button>
                        </div> : <div className="flex flex-col items-center">
                          <UploadCloud className="h-10 w-10 text-gray-400 mb-2" />
                          <p className="text-sm text-gray-500 mb-2">Click to upload thumbnail</p>
                          <p className="text-xs text-gray-400">PNG, JPG (max. 2MB)</p>
                          <Input type="file" accept="image/*" className="hidden" id="thumbnail-upload" onChange={handleThumbnailChange} />
                          <Label htmlFor="thumbnail-upload" className="mt-2 inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-brand-purple text-white hover:bg-brand-purple/90 cursor-pointer">
                            Select File
                          </Label>
                        </div>}
                    </div>
                  </div>
                  
                  <FormField control={form.control} name="category" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map(category => <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>)}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>} />

                  {/* Tags input */}
                  <div>
                    <Label>Tags (skills covered)</Label>
                    <div className="flex space-x-2 mt-2">
                      <Input type="text" placeholder="Add a tag (e.g. JavaScript)" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }} />
                      <Button type="button" onClick={handleAddTag} className="bg-brand-purple hover:bg-brand-purple/90">
                        Add
                      </Button>
                    </div>
                    {tags.length > 0 && <div className="flex flex-wrap gap-2 mt-3">
                        {tags.map((tag, index) => <div key={index} className="bg-brand-purple/10 text-brand-purple px-2 py-1 rounded-full text-sm flex items-center">
                            {tag}
                            <Button type="button" variant="ghost" className="h-4 w-4 p-0 ml-1 text-brand-purple hover:text-brand-purple/90" onClick={() => handleRemoveTag(tag)}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>)}
                      </div>}
                  </div>
                </div>
              </div>
              
              {/* Learning Objectives */}
              
              
              {/* Prerequisites / Requirements */}
              
              
              {/* Pricing and Duration */}
              <div className="border-b pb-6">
                <h2 className="text-xl font-semibold mb-4">Pricing and Duration</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField control={form.control} name="price" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Price (₹)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2">₹</span>
                            <Input type="text" placeholder="e.g. 1299" className="pl-7" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />
                  
                  <FormField control={form.control} name="duration" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Duration (months)</FormLabel>
                        <FormControl>
                          <Input type="text" placeholder="e.g. 6" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />

                  <FormField control={form.control} name="language" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Language</FormLabel>
                        <FormControl>
                          <Input type="text" placeholder="e.g. English" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />

                  <FormField control={form.control} name="lastUpdated" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Last Updated</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />
                </div>
              </div>

              {/* Instructor Information */}
              <div className="border-b pb-6">
                <h2 className="text-xl font-semibold mb-4">Instructor Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="instructorName" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Instructor Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Sarah Johnson" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />
                  
                  <FormField control={form.control} name="instructorRole" render={({
                  field
                }) => <FormItem>
                        <FormLabel>Instructor Role</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Senior Developer" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>} />
                  
                  <div className="md:col-span-2">
                    <FormField control={form.control} name="instructorBio" render={({
                    field
                  }) => <FormItem>
                          <FormLabel>Instructor Bio</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Brief biography of the instructor" rows={3} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>} />
                  </div>
                </div>
              </div>

              {/* Course Weeks */}
              

              {/* Course Curriculum */}
              <div className="border-b pb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Course Curriculum</h2>
                  <Button type="button" variant="outline" onClick={handleAddSection} className="flex items-center">
                    <Plus className="mr-1 h-4 w-4" /> Add Section
                  </Button>
                </div>
                
                {curriculum.map((section, sectionIndex) => <div key={sectionIndex} className="mb-6 border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-full">
                        <Label>Section Title</Label>
                        <div className="flex space-x-2 mt-1">
                          <Input value={section.title} onChange={e => handleSectionTitleChange(sectionIndex, e.target.value)} placeholder="Section title" />
                          <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveSection(sectionIndex)} className="flex-shrink-0">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {section.lessons.map((lesson, lessonIndex) => <div key={lessonIndex} className="flex flex-col md:flex-row gap-2 bg-gray-50 p-3 rounded-md">
                          <div className="flex-grow">
                            <Input value={lesson.title} onChange={e => handleLessonChange(sectionIndex, lessonIndex, e.target.value)} placeholder="Lesson title" className="w-full" />
                          </div>
                          
                          <div className="flex items-center">
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveLesson(sectionIndex, lessonIndex)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>)}
                    </div>
                    
                    <Button type="button" variant="outline" size="sm" onClick={() => handleAddLesson(sectionIndex)} className="mt-3">
                      <Plus className="mr-1 h-3 w-3" /> Add Lesson
                    </Button>
                  </div>)}
              </div>

              {/* Course Features */}
              <div className="border-b pb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Course Features</h2>
                  <Button type="button" variant="outline" onClick={handleAddFeature} className="flex items-center">
                    <Plus className="mr-1 h-4 w-4" /> Add Feature
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {features.map((feature, index) => <div key={index} className="flex space-x-2">
                      <Input value={feature} onChange={e => handleFeatureChange(index, e.target.value)} placeholder="Feature description" />
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveFeature(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>)}
                </div>
              </div>
              
              <div className="flex space-x-4">
                <Button type="button" variant="outline" onClick={() => navigate('/admin/courses')}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-brand-purple hover:bg-brand-purple/90" disabled={isSubmitting}>
                  {isSubmitting ? "Creating..." : "Create Course"}
                </Button>
              </div>
            </form>
          </Form>
        </Card>
      </div>
    </AdminLayout>;
};
export default NewCourse;