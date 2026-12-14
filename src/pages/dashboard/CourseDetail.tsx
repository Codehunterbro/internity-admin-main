import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Check, Clock, PlayCircle, ShoppingCart, Star, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from "@/integrations/supabase/client";

const CourseDetail = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedCourses, setSelectedCourses] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [course, setCourse] = useState<any>(null);
  
  // Fetch the course details based on the id parameter
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('courses')
          .select('*')
          .eq('id', courseId)
          .single();
        
        if (error) throw error;
        setCourse(data);
      } catch (error) {
        console.error('Error fetching course details:', error);
        toast({
          title: "Error loading course",
          description: "Could not load the course details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCourseDetails();
    }
  }, [courseId, toast]);
  
  const isInCart = selectedCourses.includes(Number(courseId));
  
  const handleAddToCart = () => {
    if (!course) return;
    
    if (isInCart) {
      setSelectedCourses(selectedCourses.filter(id => id !== course.id));
      toast({
        title: "Removed from selection",
        description: `${course.title} has been removed from your selected courses.`
      });
    } else {
      if (selectedCourses.length < 3) {
        setSelectedCourses([...selectedCourses, course.id]);
        toast({
          title: "Added to selection",
          description: `${course.title} has been added to your selected courses.`
        });
      } else {
        toast({
          title: "Selection limit reached",
          description: "You can only select up to 3 courses. Please proceed to checkout or remove a course.",
          variant: "destructive"
        });
      }
    }
  };
  
  const handleCheckout = () => {
    navigate('/checkout');
  };

  // Parse metadata if available
  const parseMetadata = (course) => {
    if (!course) return null;
    
    try {
      if (course.metadata && typeof course.metadata === 'string') {
        return JSON.parse(course.metadata);
      }
      return course.metadata || null;
    } catch (e) {
      console.error('Error parsing course metadata:', e);
      return null;
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center">
          <h2 className="text-2xl font-bold">Loading course...</h2>
        </div>
      </DashboardLayout>
    );
  }
  
  // Error state if course not found
  if (!course) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center">
          <h2 className="text-2xl font-bold">Course not found</h2>
          <p className="text-muted-foreground mt-2">The course you are looking for does not exist or has been removed.</p>
          <Button 
            onClick={() => navigate('/dashboard/courses')}
            className="mt-4"
          >
            Browse Courses
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  // Extract metadata
  const metadata = parseMetadata(course);
  const longDescription = metadata?.longDescription || course.description;
  const curriculum = metadata?.curriculum || [];
  const features = metadata?.features || [];
  const language = metadata?.language || 'English';
  const lastUpdated = metadata?.lastUpdated || 'Recent';

  return (
    <DashboardLayout>
      <div className="p-6 space-y-8">
        {/* Course header with image */}
        <div className="relative h-64 rounded-xl overflow-hidden">
          <img 
            src={course.image || "/placeholder.svg"} 
            alt={course.title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex items-end">
            <div className="p-8 text-white max-w-2xl">
              <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
              <p className="mb-4">{course.description}</p>
              <div className="flex items-center gap-6">
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-yellow-400 mr-1" />
                  <span>{course.rating || 4.5}</span>
                  <span className="text-white/70 ml-1">({metadata?.reviews || 0} reviews)</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-white/90 mr-1" />
                  <span>{course.students?.toLocaleString() || 0} students</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Course details & curriculum */}
          <div className="lg:col-span-2 space-y-8">
            {/* Course overview */}
            <Card>
              <CardHeader>
                <CardTitle>Course Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-muted-foreground">{longDescription}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-brand-purple mr-3" />
                    <div>
                      <p className="text-sm font-medium">Duration</p>
                      <p className="text-sm text-muted-foreground">{course.duration || "Not specified"}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <BookOpen className="w-5 h-5 text-brand-purple mr-3" />
                    <div>
                      <p className="text-sm font-medium">Last Updated</p>
                      <p className="text-sm text-muted-foreground">{lastUpdated}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-5 h-5 text-brand-purple mr-3" />
                    <div>
                      <p className="text-sm font-medium">Students</p>
                      <p className="text-sm text-muted-foreground">{course.students?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-brand-purple mr-3" />
                    <div>
                      <p className="text-sm font-medium">Rating</p>
                      <p className="text-sm text-muted-foreground">{course.rating || 4.5} ({metadata?.reviews || 0} reviews)</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Course curriculum */}
            <Card>
              <CardHeader>
                <CardTitle>Course Curriculum</CardTitle>
                <CardDescription>
                  This course includes {curriculum.reduce((total, section) => 
                    total + (section.lessons?.length || 0), 0) || 0} lessons and {curriculum.length} sections
                </CardDescription>
              </CardHeader>
              <CardContent>
                {curriculum && curriculum.length > 0 ? (
                  <div className="space-y-4">
                    {curriculum.map((section, index) => (
                      <div key={index} className="border rounded-lg overflow-hidden">
                        <div className="bg-gray-50 p-4 font-medium border-b">
                          {section.title}
                        </div>
                        <div className="p-4 space-y-3">
                          {section.lessons && section.lessons.map((lesson, lessonIndex) => (
                            <div key={lessonIndex} className="flex items-center justify-between py-2">
                              <div className="flex items-center">
                                {lesson.type === 'video' ? (
                                  <PlayCircle className="w-5 h-5 text-brand-purple mr-3" />
                                ) : (
                                  <BookOpen className="w-5 h-5 text-orange-500 mr-3" />
                                )}
                                <span>{lesson.title}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">{lesson.duration}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No curriculum details available yet.</p>
                )}
              </CardContent>
            </Card>
            
            {/* Instructor */}
            <Card>
              <CardHeader>
                <CardTitle>Your Instructor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple text-xl font-bold mr-4">
                    {course.instructor?.split(' ').map(n => n[0]).join('') || 'IN'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{course.instructor}</h3>
                    <p className="text-muted-foreground">{course.instructor_role || 'Instructor'}</p>
                  </div>
                </div>
                <p className="text-muted-foreground">{course.instructor_bio || 'No instructor bio available.'}</p>
              </CardContent>
            </Card>
          </div>
          
          {/* Course sidebar/card */}
          <div>
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h3 className="text-3xl font-bold mb-4">₹{course.price}</h3>
                
                <div className="space-y-4 mb-6">
                  <Button 
                    className={`w-full text-base py-6 ${isInCart ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-purple hover:bg-brand-purple-hover'}`}
                    onClick={handleAddToCart}
                  >
                    {isInCart ? (
                      <>Remove from Selection</>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Add to Selection
                      </>
                    )}
                  </Button>
                  
                  {selectedCourses.length > 0 && (
                    <Button 
                      variant="outline" 
                      className="w-full text-base py-6"
                      onClick={handleCheckout}
                    >
                      Proceed to Checkout ({selectedCourses.length}/3)
                    </Button>
                  )}
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">This course includes:</h4>
                  <ul className="space-y-2">
                    {features && features.length > 0 ? (
                      features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mr-2 shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mr-2 shrink-0" />
                          <span className="text-muted-foreground">Full course access</span>
                        </li>
                        <li className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mr-2 shrink-0" />
                          <span className="text-muted-foreground">Certificate upon completion</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CourseDetail;
