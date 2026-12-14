
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const HeroSection = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-hero-pattern -z-10"></div>
      <div className="blob-shape bg-brand-purple/30 w-72 h-72 -top-20 -left-20"></div>
      <div className="blob-shape bg-brand-purple/20 w-96 h-96 top-1/4 -right-20"></div>

      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Hero content */}
          <div className={`w-full lg:w-1/2 text-center lg:text-left ${isLoaded ? 'animate-fade-up' : 'opacity-0'}`}>
            <h1 className="font-bold mb-6 leading-tight">
              Getting <span className="text-brand-purple">Quality</span> Education is Now More <span className="text-brand-purple">Easy</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg mx-auto lg:mx-0">
              Transform your passion into expertise with our diverse range of expert-led courses. Learn at your own pace, anywhere, and unlock various modern opportunities to grow, achieve, and succeed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/signup" className="btn-primary inline-flex items-center justify-center">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/courses" className="btn-outline inline-flex items-center justify-center">
                Browse Courses
              </Link>
            </div>
            
            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              <div className="text-center">
                <h3 className="text-3xl font-bold text-brand-purple mb-1">100+</h3>
                <p className="text-sm text-muted-foreground">Courses</p>
              </div>
              <div className="text-center">
                <h3 className="text-3xl font-bold text-brand-purple mb-1">50+</h3>
                <p className="text-sm text-muted-foreground">Instructors</p>
              </div>
              <div className="text-center">
                <h3 className="text-3xl font-bold text-brand-purple mb-1">10k+</h3>
                <p className="text-sm text-muted-foreground">Students</p>
              </div>
            </div>
          </div>
          
          {/* Hero image */}
          <div className={`w-full lg:w-1/2 ${isLoaded ? 'animate-fade-in delay-300' : 'opacity-0'}`}>
            <div className="relative">
              <img 
                src="/lovable-uploads/c77cf694-5383-42e6-af20-364cd876499c.png" 
                alt="Learning illustration" 
                className="w-full h-auto max-w-lg mx-auto object-contain rounded-2xl animate-float"
                loading="lazy"
              />
              
              {/* Floating elements */}
              <div className="absolute top-10 -left-6 glass-card p-3 animate-float shadow-md" style={{animationDelay: '1s'}}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <span className="text-green-600 text-xs font-medium">+3</span>
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium">Internships</p>
                    <p className="text-xs text-muted-foreground">Guaranteed</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -bottom-2 -right-2 glass-card p-3 animate-float" style={{animationDelay: '2s'}}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 text-xs font-medium">12</span>
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-medium">Months Program</p>
                    <p className="text-xs text-muted-foreground">Study + Internship</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
