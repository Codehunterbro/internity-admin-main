
import { useEffect, useRef } from 'react';
import { Star, Quote } from 'lucide-react';

// Sample testimonials data for the first row (right to left)
const rtlTestimonials = [
  {
    id: 1,
    content: "The combination of structured learning and internship experience was exactly what I needed. In just a year, I gained both theoretical knowledge and practical skills that helped me land my dream job!",
    name: "James Wilson",
    role: "Software Developer at TechCorp",
    avatar: null,
    rating: 5
  },
  {
    id: 2,
    content: "I tried several online courses before, but none provided the comprehensive experience that this program offers. The mentorship during both the learning and internship phases was invaluable.",
    name: "Emily Rodriguez",
    role: "UX Designer at CreativeMinds",
    avatar: null,
    rating: 5
  },
  {
    id: 3,
    content: "As someone transitioning from a non-tech background, I was worried about keeping up. The curriculum was perfectly structured for beginners, and the internship phase gave me real-world confidence.",
    name: "Michael Chen",
    role: "Data Analyst at AnalyticsPro",
    avatar: null,
    rating: 4
  },
  {
    id: 4,
    content: "The instructors are true experts who care about your success. They went above and beyond to ensure I understood complex concepts, and were always available for questions during my internship.",
    name: "Sarah Johnson",
    role: "Frontend Developer at WebSolutions",
    avatar: null,
    rating: 5
  }
];

// Sample testimonials data for the second row (left to right)
const ltrTestimonials = [
  {
    id: 5,
    content: "This program changed my career trajectory completely. The practical projects and internship placements gave me exactly what I needed to stand out in job interviews.",
    name: "David Kim",
    role: "Mobile Developer at AppTech",
    avatar: null,
    rating: 5
  },
  {
    id: 6,
    content: "The curriculum is constantly updated with the latest industry trends. I never felt like I was learning outdated information, which was a concern I had with other bootcamps.",
    name: "Olivia Martinez",
    role: "Cloud Engineer at CloudSolutions",
    avatar: null,
    rating: 4
  },
  {
    id: 7,
    content: "Worth every penny! The ROI on this program is incredible. I was able to increase my salary by 40% after completing the course and internship.",
    name: "Aiden Thompson",
    role: "Full Stack Developer at DevSquad",
    avatar: null,
    rating: 5
  },
  {
    id: 8,
    content: "The community aspect was unexpected but so valuable. I met amazing peers who became friends and professional connections. We still collaborate on projects today!",
    name: "Jessica Park",
    role: "Product Manager at TechInnovate",
    avatar: null,
    rating: 5
  }
];

const TestimonialsSection = () => {
  const rtlTrackRef = useRef<HTMLDivElement>(null);
  const ltrTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // For right-to-left scrolling track
    let rtlPosition = 0;
    let rtlMaxScroll = 0;
    let rtlAnimationId: number;
    let rtlPaused = false;

    // For left-to-right scrolling track
    let ltrPosition = 0;
    let ltrMaxScroll = 0;
    let ltrAnimationId: number;
    let ltrPaused = false;

    if (rtlTrackRef.current && ltrTrackRef.current) {
      // Initialize right-to-left scrolling
      const rtlTrack = rtlTrackRef.current;
      rtlMaxScroll = rtlTrack.scrollWidth / 2;

      // Initialize left-to-right scrolling
      const ltrTrack = ltrTrackRef.current;
      // For left-to-right scrolling, start from a negative position
      ltrPosition = -ltrTrack.scrollWidth / 2;
      ltrMaxScroll = 0; // We'll reset when we reach 0
    }

    function scrollRightToLeft() {
      if (rtlTrackRef.current && !rtlPaused) {
        rtlPosition += 0.5; // Adjust scroll speed here
        
        if (rtlPosition >= rtlMaxScroll) {
          rtlPosition = 0;
        }
        
        rtlTrackRef.current.style.transform = `translateX(-${rtlPosition}px)`;
      }
      rtlAnimationId = requestAnimationFrame(scrollRightToLeft);
    }

    function scrollLeftToRight() {
      if (ltrTrackRef.current && !ltrPaused) {
        ltrPosition += 0.5; // Adjust scroll speed here
        
        // Reset when we reach 0 (original position)
        if (ltrPosition >= 0) {
          ltrPosition = -ltrTrackRef.current.scrollWidth / 2;
        }
        
        ltrTrackRef.current.style.transform = `translateX(${ltrPosition}px)`;
      }
      ltrAnimationId = requestAnimationFrame(scrollLeftToRight);
    }

    // Start both scrolling animations
    scrollRightToLeft();
    scrollLeftToRight();

    // Set up event listeners for hover pausing
    const rtlContainer = document.getElementById('rtl-container');
    const ltrContainer = document.getElementById('ltr-container');
    
    const handleRtlMouseEnter = () => {
      rtlPaused = true;
    };
    
    const handleRtlMouseLeave = () => {
      rtlPaused = false;
    };
    
    const handleLtrMouseEnter = () => {
      ltrPaused = true;
    };
    
    const handleLtrMouseLeave = () => {
      ltrPaused = false;
    };
    
    if (rtlContainer) {
      rtlContainer.addEventListener('mouseenter', handleRtlMouseEnter);
      rtlContainer.addEventListener('mouseleave', handleRtlMouseLeave);
    }
    
    if (ltrContainer) {
      ltrContainer.addEventListener('mouseenter', handleLtrMouseEnter);
      ltrContainer.addEventListener('mouseleave', handleLtrMouseLeave);
    }

    return () => {
      cancelAnimationFrame(rtlAnimationId);
      cancelAnimationFrame(ltrAnimationId);
      
      if (rtlContainer) {
        rtlContainer.removeEventListener('mouseenter', handleRtlMouseEnter);
        rtlContainer.removeEventListener('mouseleave', handleRtlMouseLeave);
      }
      
      if (ltrContainer) {
        ltrContainer.removeEventListener('mouseenter', handleLtrMouseEnter);
        ltrContainer.removeEventListener('mouseleave', handleLtrMouseLeave);
      }
    };
  }, []);

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star 
        key={i} 
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} 
        fill={i < rating ? 'currentColor' : 'none'}
      />
    ));
  };

  return (
    <section className="py-20 bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h6 className="text-sm font-semibold uppercase tracking-wider text-brand-purple mb-3">Testimonials</h6>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Success Stories from Our Students</h2>
          <p className="text-muted-foreground text-lg">
            Hear from our graduates who have transformed their careers through our comprehensive program.
          </p>
        </div>

        {/* Right-to-Left Scrolling Testimonials */}
        <div id="rtl-container" className="relative overflow-hidden mb-10">
          <div id="rtl-track" ref={rtlTrackRef} className="flex">
            {/* First set of testimonials */}
            {rtlTestimonials.map((testimonial) => (
              <div 
                key={testimonial.id} 
                className="flex-shrink-0 w-72 md:w-96 p-6 mx-4 bg-white rounded-xl shadow-md border border-gray-100"
              >
                <div className="flex mb-4 items-center">
                  <div className="w-12 h-12 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple font-bold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <Quote className="w-8 h-8 text-brand-purple opacity-20 mb-1" />
                <p className="text-muted-foreground">{testimonial.content}</p>
              </div>
            ))}
            
            {/* Duplicate the same testimonials for infinite scroll */}
            {rtlTestimonials.map((testimonial) => (
              <div 
                key={`dup-${testimonial.id}`} 
                className="flex-shrink-0 w-72 md:w-96 p-6 mx-4 bg-white rounded-xl shadow-md border border-gray-100"
              >
                <div className="flex mb-4 items-center">
                  <div className="w-12 h-12 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple font-bold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <Quote className="w-8 h-8 text-brand-purple opacity-20 mb-1" />
                <p className="text-muted-foreground">{testimonial.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Left-to-Right Scrolling Testimonials */}
        <div id="ltr-container" className="relative overflow-hidden">
          <div id="ltr-track" ref={ltrTrackRef} className="flex">
            {/* First set of testimonials */}
            {ltrTestimonials.map((testimonial) => (
              <div 
                key={testimonial.id} 
                className="flex-shrink-0 w-72 md:w-96 p-6 mx-4 bg-white rounded-xl shadow-md border border-gray-100"
              >
                <div className="flex mb-4 items-center">
                  <div className="w-12 h-12 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple font-bold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <Quote className="w-8 h-8 text-brand-purple opacity-20 mb-1" />
                <p className="text-muted-foreground">{testimonial.content}</p>
              </div>
            ))}
            
            {/* Duplicate the same testimonials for infinite scroll */}
            {ltrTestimonials.map((testimonial) => (
              <div 
                key={`dup-${testimonial.id}`} 
                className="flex-shrink-0 w-72 md:w-96 p-6 mx-4 bg-white rounded-xl shadow-md border border-gray-100"
              >
                <div className="flex mb-4 items-center">
                  <div className="w-12 h-12 bg-brand-purple/10 rounded-full flex items-center justify-center text-brand-purple font-bold">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="ml-4">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex mb-3">
                  {renderStars(testimonial.rating)}
                </div>
                <Quote className="w-8 h-8 text-brand-purple opacity-20 mb-1" />
                <p className="text-muted-foreground">{testimonial.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
