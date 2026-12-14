
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Clock, Users, Bookmark } from 'lucide-react';

// Sample courses data
const popularCourses = [
  {
    id: 1,
    title: "Web Development",
    description: "Master HTML, CSS, JavaScript and modern frameworks",
    image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
    instructor: "Sarah Johnson",
    instructorRole: "Senior Developer",
    rating: 4.9,
    students: 2547,
    duration: "6 months",
    price: 1299,
    tags: ["Frontend", "Backend", "Full-Stack"]
  },
  {
    id: 2,
    title: "UI/UX Design",
    description: "Create beautiful, functional interfaces that users love",
    image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
    instructor: "Michael Chen",
    instructorRole: "Design Lead",
    rating: 4.8,
    students: 1842,
    duration: "6 months",
    price: 1199,
    tags: ["Design", "User Experience", "Interfaces"]
  },
  {
    id: 3,
    title: "Data Science & Analytics",
    description: "Analyze complex data and extract meaningful insights",
    image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
    instructor: "Priya Sharma",
    instructorRole: "Data Scientist",
    rating: 4.7,
    students: 2105,
    duration: "6 months",
    price: 1399,
    tags: ["Python", "Machine Learning", "Visualization"]
  }
];

const CourseCard = ({ course }: { course: typeof popularCourses[0] }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md border border-gray-100 flex flex-col group 
      hover:bg-brand-purple/5 hover:border-brand-purple/20 
      hover:-translate-y-2 hover:scale-[1.02]">
      {/* Course image */}
      <div className="aspect-video relative overflow-hidden">
        <div className={`image-wrapper ${isImageLoaded ? 'image-loaded' : 'image-loading'}`}>
          <img
            src={course.image}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onLoad={() => setIsImageLoaded(true)}
            loading="lazy"
          />
        </div>
        <div className="absolute top-4 right-4">
          <Bookmark className="w-6 h-6 text-white bg-brand-purple/80 p-1 rounded-full cursor-pointer hover:bg-brand-purple transition-colors" />
        </div>
      </div>
      
      {/* Course content */}
      <div className="p-6 flex-grow flex flex-col">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {course.tags.slice(0, 2).map((tag, index) => (
            <span 
              key={index}
              className="text-xs font-medium bg-brand-purple/10 px-2 py-1 rounded-full text-brand-purple"
            >
              {tag}
            </span>
          ))}
          {course.tags.length > 2 && (
            <span className="text-xs font-medium bg-brand-purple/10 px-2 py-1 rounded-full text-brand-purple">
              +{course.tags.length - 2}
            </span>
          )}
        </div>
        
        {/* Title and description */}
        <h3 className="text-xl font-semibold mb-2 group-hover:text-brand-purple transition-colors">{course.title}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 group-hover:text-brand-purple/80 transition-colors">{course.description}</p>
        
        {/* Course meta */}
        <div className="flex items-center justify-between mb-4 text-sm">
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-400 mr-1" />
            <span className="font-medium">{course.rating}</span>
          </div>
          <div className="flex items-center">
            <Users className="w-4 h-4 text-muted-foreground mr-1" />
            <span>{course.students.toLocaleString()}</span>
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 text-muted-foreground mr-1" />
            <span>{course.duration}</span>
          </div>
        </div>
        
        {/* Instructor */}
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple font-bold mr-3">
            {course.instructor.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <p className="font-medium text-sm group-hover:text-brand-purple transition-colors">{course.instructor}</p>
            <p className="text-xs text-muted-foreground group-hover:text-brand-purple/80 transition-colors">{course.instructorRole}</p>
          </div>
        </div>
        
        {/* Price and button */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
          <div>
            <p className="text-brand-purple font-bold">${course.price}</p>
            <p className="text-xs text-muted-foreground">Full program access</p>
          </div>
          <Link 
            to={`/courses/${course.id}`}
            className="btn-primary py-2 px-4 inline-flex items-center text-sm group-hover:bg-brand-purple-hover"
          >
            Details <ArrowRight className="ml-1 w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

const CoursesSection = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const section = document.getElementById('courses-section');
      if (section) {
        const sectionTop = section.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        if (sectionTop < windowHeight * 0.75) {
          setIsVisible(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on initial load
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section id="courses-section" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center mb-12">
          <div className="text-center md:text-left mb-6 md:mb-0">
            <h6 className="text-sm font-semibold uppercase tracking-wider text-brand-purple mb-3">Featured Programs</h6>
            <h2 className="text-3xl md:text-4xl font-bold">Popular Courses</h2>
          </div>
          <Link 
            to="/courses" 
            className="inline-flex items-center text-brand-purple font-semibold hover:underline"
          >
            View All Courses <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>

        <div 
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-opacity duration-1000 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {popularCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoursesSection;
