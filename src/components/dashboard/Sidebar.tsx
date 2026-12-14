
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Award, 
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HelpCircle,
  BookOpen
} from 'lucide-react';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  isActive: boolean;
  isCollapsed: boolean;
}

const SidebarItem = ({ icon, label, to, isActive, isCollapsed }: SidebarItemProps) => {
  return (
    <Link
      to={to}
      className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
        isActive 
          ? 'bg-brand-purple text-white' 
          : 'text-gray-600 hover:bg-gray-100'
      } ${isCollapsed ? 'justify-center' : ''}`}
    >
      <div className="flex-shrink-0">{icon}</div>
      {!isCollapsed && <span className="ml-3">{label}</span>}
    </Link>
  );
};

const Sidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isPathActive = (path: string) => {
    return location.pathname === path;
  };

  const navigation = [
    { 
      label: 'Dashboard', 
      icon: <LayoutDashboard size={20} />, 
      to: '/dashboard' 
    },
    { 
      label: 'My Courses', 
      icon: <BookOpen size={20} />, 
      to: '/dashboard/my-courses' 
    },
    { 
      label: 'Courses', 
      icon: <GraduationCap size={20} />, 
      to: '/dashboard/courses' 
    },
    { 
      label: 'Assignments', 
      icon: <ClipboardList size={20} />, 
      to: '/dashboard/assignments' 
    },
    { 
      label: 'Achievements', 
      icon: <Award size={20} />, 
      to: '/dashboard/achievements' 
    },
  ];

  return (
    <aside 
      className={`bg-white border-r border-gray-200 h-screen transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      } flex flex-col`}
    >
      {/* Sidebar header */}
      <div className={`h-16 flex items-center ${isCollapsed ? 'justify-center' : 'px-6'} border-b border-gray-200`}>
        {!isCollapsed && (
          <Link to="/dashboard" className="flex items-center">
            <span className="text-xl font-bold text-brand-purple">INTERNITY</span>
          </Link>
        )}
        {isCollapsed && (
          <Link to="/dashboard" className="flex items-center justify-center">
            <span className="text-xl font-bold text-brand-purple">IN</span>
          </Link>
        )}
      </div>
      
      {/* Sidebar navigation */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {navigation.map((item) => (
          <SidebarItem
            key={item.to}
            icon={item.icon}
            label={item.label}
            to={item.to}
            isActive={isPathActive(item.to)}
            isCollapsed={isCollapsed}
          />
        ))}
      </div>
      
      {/* Sidebar footer - Now contains only collapse button and Help Center */}
      <div className="p-4 border-t border-gray-200 space-y-1">
        {/* Help Center - Moved to the bottom */}
        {!isCollapsed && (
          <div className="bg-black rounded-lg p-4 text-white mb-4">
            <div className="relative">
              <div className="bg-purple-400 w-16 h-16 rounded-full absolute -top-10 left-1/2 transform -translate-x-1/2 flex items-center justify-center">
                <HelpCircle className="h-8 w-8 text-black" />
              </div>
            </div>
            <h3 className="text-xl text-center font-semibold mt-8 mb-2">Help Center</h3>
            <p className="text-gray-400 text-sm text-center mb-4">Have a problem? <br />Send us a message!</p>
            <button className="w-full bg-white text-black py-3 px-4 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium">
              Go to help center
            </button>
          </div>
        )}
        
        {/* Collapse button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="mt-4 w-full flex items-center justify-center p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
