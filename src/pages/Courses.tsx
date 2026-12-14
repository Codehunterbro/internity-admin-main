
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Star, Clock, Users, Bookmark } from 'lucide-react';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';

// Extended course data with 16 courses
const allCourses = [{
  id: 1,
  title: "Web Development Fundamentals",
  description: "Master HTML, CSS, JavaScript and modern frameworks",
  image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  instructor: "Sarah Johnson",
  instructorRole: "Senior Developer",
  rating: 4.9,
  students: 2547,
  duration: "6 months",
  price: 1299,
  category: "Web Development",
  tags: ["Frontend", "Backend", "Full-Stack"]
}, {
  id: 2,
  title: "UI/UX Design Masterclass",
  description: "Create beautiful, functional interfaces that users love",
  image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  instructor: "Michael Chen",
  instructorRole: "Design Lead",
  rating: 4.8,
  students: 1842,
  duration: "6 months",
  price: 1199,
  category: "UI/UX Design",
  tags: ["Design", "User Experience", "Interfaces"]
}, {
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
  category: "Data Science",
  tags: ["Python", "Machine Learning", "Visualization"]
}, {
  id: 4,
  title: "Mobile App Development",
  description: "Build native and cross-platform mobile applications",
  image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  instructor: "David Wilson",
  instructorRole: "Mobile Developer",
  rating: 4.6,
  students: 1654,
  duration: "6 months",
  price: 1299,
  category: "Mobile Development",
  tags: ["React Native", "Flutter", "iOS", "Android"]
}, {
  id: 5,
  title: "DevOps & Cloud Engineering",
  description: "Master modern infrastructure and deployment practices",
  image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  instructor: "Robert Taylor",
  instructorRole: "DevOps Engineer",
  rating: 4.8,
  students: 1256,
  duration: "6 months",
  price: 1499,
  category: "DevOps",
  tags: ["AWS", "Docker", "Kubernetes", "CI/CD"]
}, {
  id: 6,
  title: "Cybersecurity Fundamentals",
  description: "Protect systems and networks from digital attacks",
  image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  instructor: "Elena Rodriguez",
  instructorRole: "Security Specialist",
  rating: 4.9,
  students: 1876,
  duration: "6 months",
  price: 1599,
  category: "Cybersecurity",
  tags: ["Network Security", "Ethical Hacking", "Cryptography"]
}, {
  id: 7,
  title: "Artificial Intelligence Foundations",
  description: "Learn the fundamentals of AI and neural networks",
  image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  instructor: "James Lee",
  instructorRole: "AI Researcher",
  rating: 4.9,
  students: 2235,
  duration: "8 months",
  price: 1799,
  category: "Artificial Intelligence",
  tags: ["Machine Learning", "Neural Networks", "Deep Learning"]
}, {
  id: 8,
  title: "Blockchain Development",
  description: "Build decentralized applications and smart contracts",
  image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  instructor: "Akira Tanaka",
  instructorRole: "Blockchain Developer",
  rating: 4.7,
  students: 1587,
  duration: "7 months",
  price: 1699,
  category: "Blockchain",
  tags: ["Ethereum", "Smart Contracts", "Web3"]
}, {
  id: 9,
  title: "Digital Marketing Mastery",
  description: "Create effective digital marketing strategies and campaigns",
  image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  instructor: "Sofia Garcia",
  instructorRole: "Marketing Director",
  rating: 4.8,
  students: 2789,
  duration: "4 months",
  price: 1199,
  category: "Marketing",
  tags: ["SEO", "Social Media", "Content Marketing"]
}, {
  id: 10,
  title: "Game Development with Unity",
  description: "Create engaging 2D and 3D games with Unity engine",
  image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  instructor: "Lucas Martin",
  instructorRole: "Game Developer",
  rating: 4.9,
  students: 2045,
  duration: "8 months",
  price: 1499,
  category: "Game Development",
  tags: ["Unity", "C#", "Game Design"]
}, {
  id: 11,
  title: "Python Programming Advanced",
  description: "Take your Python skills to the next level",
  image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  instructor: "Nina Thompson",
  instructorRole: "Python Expert",
  rating: 4.8,
  students: 3156,
  duration: "5 months",
  price: 1299,
  category: "Programming",
  tags: ["Python", "Algorithms", "Data Structures"]
}, {
  id: 12,
  title: "Project Management Professional",
  description: "Master project management methodologies and practices",
  image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  instructor: "Marcus Johnson",
  instructorRole: "Senior PM",
  rating: 4.7,
  students: 2432,
  duration: "4 months",
  price: 1299,
  category: "Project Management",
  tags: ["Agile", "Scrum", "PMP"]
}, {
  id: 13,
  title: "Financial Analysis & Modeling",
  description: "Learn to create financial models and perform analysis",
  image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  instructor: "Amanda White",
  instructorRole: "Financial Analyst",
  rating: 4.8,
  students: 1856,
  duration: "5 months",
  price: 1399,
  category: "Finance",
  tags: ["Excel", "Financial Modeling", "Valuation"]
}, {
  id: 14,
  title: "Video Production & Editing",
  description: "Create professional video content from start to finish",
  image: "/lovable-uploads/b6ac6e60-8e3e-44b5-bb6e-7c21d7117e04.png",
  instructor: "Carlos Mendez",
  instructorRole: "Video Producer",
  rating: 4.9,
  students: 1987,
  duration: "6 months",
  price: 1299,
  category: "Media Production",
  tags: ["Video Editing", "Premiere Pro", "After Effects"]
}, {
  id: 15,
  title: "Advanced JavaScript & React",
  description: "Master advanced JavaScript concepts and React framework",
  image: "/lovable-uploads/bc525dd2-8b3b-4926-9785-ddb76c4e8897.png",
  instructor: "Daniel Kim",
  instructorRole: "Frontend Architect",
  rating: 4.9,
  students: 2675,
  duration: "6 months",
  price: 1499,
  category: "Web Development",
  tags: ["JavaScript", "React", "Redux"]
}, {
  id: 16,
  title: "Content Creation & Strategy",
  description: "Create compelling content and effective content strategies",
  image: "/lovable-uploads/159efcea-2666-4aaa-8116-8fae861f3643.png",
  instructor: "Emma Roberts",
  instructorRole: "Content Strategist",
  rating: 4.7,
  students: 2156,
  duration: "4 months",
  price: 1199,
  category: "Content Creation",
  tags: ["Content Strategy", "Copywriting", "Brand Storytelling"]
}];

const CourseCard = ({
  course
}: {
  course: typeof allCourses[0];
}) => {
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
        <div className="absolute top-4 right-4 z-10">
          <Bookmark className="w-6 h-6 text-white bg-brand-purple/80 p-1 rounded-full cursor-pointer hover:bg-brand-purple transition-colors" />
        </div>
      </div>
      
      {/* Course content */}
      <div className="p-6 flex-grow flex flex-col">
        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {course.tags.slice(0, 2).map((tag, index) => (
            <span key={index} className="text-xs font-medium bg-brand-purple/10 px-2 py-1 rounded-full text-brand-purple">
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
          <Link to={`/courses/${course.id}`} className="btn-primary py-2 px-4 inline-flex items-center text-sm group-hover:bg-brand-purple-hover">
            Details <ArrowRight className="ml-1 w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

const categories = ["All Categories", "Web Development", "UI/UX Design", "Data Science", "Mobile Development", "DevOps", "Cybersecurity", "Artificial Intelligence", "Blockchain", "Marketing", "Game Development", "Programming", "Project Management", "Finance", "Media Production", "Content Creation"];

const Courses = () => {
  const [activeCategory, setActiveCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const filteredCourses = allCourses.filter(course => {
    const categoryMatch = activeCategory === "All Categories" || course.category === activeCategory;
    const searchMatch = !searchQuery || course.title.toLowerCase().includes(searchQuery.toLowerCase()) || course.description.toLowerCase().includes(searchQuery.toLowerCase()) || course.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return categoryMatch && searchMatch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        {/* Header */}
        <section className="pt-32 pb-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Courses</h1>
              <p className="text-lg text-muted-foreground mb-8">
                Discover our wide range of courses designed to help you master new skills and advance your career.
              </p>
              
              {/* Search */}
              <div className="max-w-xl mx-auto">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search for courses..." 
                    className="w-full px-5 py-3 pl-12 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent" 
                    value={searchQuery} 
                    onChange={e => setSearchQuery(e.target.value)} 
                  />
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Category Filter */}
        <section className="py-6 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center flex-wrap gap-3">
              {categories.map(category => (
                <button 
                  key={category} 
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === category 
                      ? 'bg-brand-purple text-white' 
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>
        
        {/* Course Listings */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredCourses.map(course => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <h3 className="text-xl font-medium mb-2">No courses found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your search or filter criteria</p>
                <button onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All Categories");
                }} className="btn-primary">
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Courses;
