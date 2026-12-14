
import { Search } from 'lucide-react';
import { Button } from "@/components/ui/button";

const categories = [
  { name: "Coding", active: true },
  { name: "Design", active: false },
  { name: "Health", active: false },
  { name: "Business", active: false },
  { name: "Marketing", active: false }
];

const PathwaysSection = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Card - Pathways */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
            <h2 className="text-3xl font-bold mb-4">Pathways</h2>
            <p className="text-muted-foreground mb-6">
              Dive into a <span className="font-medium text-foreground">world of knowledge</span> tailored to your goals. Explore curated courses...
            </p>
            
            <div className="bg-gray-100 rounded-lg h-40 mb-6 w-full"></div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map((category, index) => (
                <button 
                  key={index}
                  className={`px-4 py-2 rounded-full text-sm font-medium ${
                    category.active 
                      ? 'bg-black text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.name}
                </button>
              ))}
              <button className="px-4 py-2 rounded-full text-sm font-medium bg-black text-white flex items-center justify-center">
                <span className="sr-only">More</span>
                <span className="block w-1 h-1 bg-white rounded-full mx-0.5"></span>
                <span className="block w-1 h-1 bg-white rounded-full mx-0.5"></span>
                <span className="block w-1 h-1 bg-white rounded-full mx-0.5"></span>
              </button>
            </div>
          </div>
          
          {/* Right Card - Discover learning path */}
          <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-100">
            <h2 className="text-3xl font-bold mb-4">Discover learning path</h2>
            <p className="text-muted-foreground mb-6">
              Stay organized and on track with your <span className="font-medium text-foreground">personalized</span> schedule.
            </p>
            
            <div className="relative mb-6">
              <input 
                type="text" 
                placeholder="Search for education desire..." 
                className="w-full py-3 px-4 pr-12 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-purple text-white p-1.5 rounded-full">
                <Search className="w-4 h-4" />
              </button>
            </div>
            
            <div className="bg-gray-100 rounded-lg overflow-hidden h-32 relative">
              <div className="absolute bottom-0 left-0 right-0 h-32">
                <svg viewBox="0 0 600 200" className="w-full h-full">
                  <path 
                    d="M0,100 C150,30 350,170 600,100 L600,200 L0,200 Z" 
                    fill="rgba(128, 231, 200, 0.6)"
                  />
                  <path 
                    d="M0,125 C150,80 350,170 600,125 L600,200 L0,200 Z" 
                    fill="rgba(128, 231, 200, 0.8)"
                  />
                  <path 
                    d="M0,150 C150,130 350,190 600,150 L600,200 L0,200 Z" 
                    fill="rgba(128, 231, 200, 1)"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Gradient Card */}
        <div className="mt-8 rounded-xl overflow-hidden">
          <div className="bg-gradient-to-r from-yellow-400 via-yellow-300 to-green-400 p-10 relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">New-packed education</h2>
                <p className="text-white/90 mb-8">
                  Your personal hub for insights and analytics. Visualize your progress identify...
                </p>
                <div className="flex gap-4">
                  <Button className="bg-white/20 text-white backdrop-blur-sm hover:bg-white/30 rounded-full">
                    All Courses
                  </Button>
                  <Button className="bg-white text-black hover:bg-white/90 rounded-full">
                    Join us
                  </Button>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="mb-4">
                  <h3 className="text-xl font-bold mb-1">Creative Strategy for: Cozy Cat Co.</h3>
                  <p className="text-sm text-gray-500">(hypothetical company)</p>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <p className="font-medium">Target Audience:</p>
                    <p className="text-sm text-gray-600">Cat owners who prioritize their feline's comfort, well-being, and style.</p>
                  </div>
                  
                  <div>
                    <p className="font-medium">Brand Identity:</p>
                    <p className="text-sm text-gray-600">Cozy Cat Co. aims to be the go-to brand for premium, sustainable, and stylish cat bedding.</p>
                  </div>
                  
                  <ul className="list-disc pl-5 text-sm text-gray-600 space-y-2">
                    <li>Increase brand awareness among cat owners</li>
                    <li>Launch Cozy Cat beds as premium products</li>
                    <li>Build community through social sharing and engagement</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
};

export default PathwaysSection;
