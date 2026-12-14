
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BookOpen, Clock, Search, Star, Users } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from '@/hooks/use-toast';

// Course categories
const categories = [
  'All Courses',
  'Web Development',
  'Mobile Development',
  'UI/UX Design',
  'Data Science',
  'Machine Learning',
  'DevOps',
  'Cloud Computing',
  'Cybersecurity'
];

const Courses = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Courses');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchCourses();
  }, []);
  
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast({
        title: 'Error loading courses',
        description: 'Could not load courses. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Filter courses based on search query and selected category
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        course.short_description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All Courses' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Function to display course features
  const getCourseFeatures = (course) => {
    if (course.course_features && Array.isArray(course.course_features)) {
      return course.course_features;
    }
    return [];
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">Explore Courses</h1>
          <p className="text-muted-foreground">Browse our diverse range of courses to advance your skills</p>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="search"
              placeholder="Search for courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full"
            />
          </div>
        </div>
        
        {/* Categories */}
        <div className="flex overflow-x-auto py-2 gap-2 no-scrollbar">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium ${
                selectedCategory === category
                  ? 'bg-brand-purple text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        
        {/* Loading state */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-purple"></div>
          </div>
        )}
        
        {/* Courses grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <Link key={course.id} to={`/dashboard/courses/${course.id}`}>
                <Card className="overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
                  {/* Course Image */}
                  <div className="relative w-full h-48 overflow-hidden bg-gray-100">
                    <img 
                      src={course.image || "/placeholder.svg"} 
                      alt={course.title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <CardContent className="p-5 flex-1 flex flex-col">
                    {/* Tags Row */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {course.tags && course.tags.slice(0, 2).map((tag, index) => (
                        <span 
                          key={index}
                          className="text-xs font-medium bg-gray-100 px-2 py-1 rounded-full text-gray-700"
                        >
                          {tag}
                        </span>
                      ))}
                      {course.tags && course.tags.length > 2 && (
                        <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded-full text-gray-700">
                          +{course.tags.length - 2}
                        </span>
                      )}
                    </div>
                    
                    {/* Course Title */}
                    <h3 className="font-bold text-xl mb-2">{course.title}</h3>
                    
                    {/* Course Description */}
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {course.short_description || course.description}
                    </p>
                    
                    {/* Course Features */}
                    {getCourseFeatures(course).length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-medium text-sm mb-1">Features:</h4>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {getCourseFeatures(course).slice(0, 2).map((feature, idx) => (
                            <li key={idx} className="flex items-center gap-1">
                              <div className="w-1 h-1 bg-brand-purple rounded-full"></div>
                              <span>{feature}</span>
                            </li>
                          ))}
                          {getCourseFeatures(course).length > 2 && (
                            <li className="text-brand-purple">+{getCourseFeatures(course).length - 2} more features</li>
                          )}
                        </ul>
                      </div>
                    )}
                    
                    {/* Ratings & Details */}
                    <div className="flex items-center mb-4 text-sm gap-4">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                        <span className="font-medium">{course.rating || 4.5}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 text-muted-foreground mr-1" />
                        <span>{course.students?.toLocaleString() || 0}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 text-muted-foreground mr-1" />
                        <span>{course.duration || "6 months"}</span>
                      </div>
                    </div>
                    
                    {/* Instructor Info & Price */}
                    <div className="flex items-center justify-between mt-auto pt-4 border-t">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-sm font-bold">
                          {course.instructor?.split(' ').map(n => n[0]).join('') || 'IN'}
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium">{course.instructor}</p>
                          <p className="text-xs text-muted-foreground">{course.instructor_role || 'Instructor'}</p>
                        </div>
                      </div>
                      <div className="text-xl font-bold text-purple-600">
                        {/* Display Indian Rupee symbol by default */}
                        {course.currency || '₹'}{course.price_inr || course.price}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
        
        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground opacity-30" />
            <h3 className="mt-4 text-lg font-medium">No courses found</h3>
            <p className="mt-1 text-muted-foreground">
              Try adjusting your search or filter to find what you're looking for.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Courses;
