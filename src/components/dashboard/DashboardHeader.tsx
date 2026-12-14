
import { useState } from 'react';
import { Menu, Bell, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ProfileDialog from './ProfileDialog';
import SettingsDialog from './SettingsDialog';

interface DashboardHeaderProps {
  onToggleSidebar: () => void;
  onOpenNotifications: () => void;
}

const DashboardHeader = ({ onToggleSidebar, onOpenNotifications }: DashboardHeaderProps) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Sample profile data for the ProfileDialog
  const profileData = {
    name: "Michael",
    avatar: "/lovable-uploads/436909e6-61b3-49c7-951c-9031f6b13e25.png",
    username: "@michael",
    stats: {
      pending: 5,
      active: 3,
      completed: 12
    },
    courses: [
      {
        name: "UI/UX Design Fundamentals",
        icon: "/lovable-uploads/53b940d6-be08-4e1f-a6e9-c584920889d3.png",
        progress: "75% Complete"
      },
      {
        name: "Web Development Basics",
        icon: "/lovable-uploads/b0a1ef0a-3e00-42b7-96f9-02e40382fadc.png", 
        progress: "50% Complete"
      }
    ]
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 sticky top-0 z-30">
      <div className="flex-1 flex items-center">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="mr-2 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Search bar */}
        <div className="relative max-w-md w-full hidden md:block ml-4">
          <Input
            type="search"
            placeholder="Search..."
            className="w-full pl-4 h-9"
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Notification icon */}
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={onOpenNotifications}
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </Button>

        {/* Profile button */}
        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
          onClick={() => setShowProfileMenu(true)}
        >
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <User className="h-4 w-4 text-purple-600" />
          </div>
          <div className="hidden md:block text-sm font-medium">
            Michael
          </div>
        </Button>
      </div>

      {/* Profile Dialog */}
      <ProfileDialog
        isOpen={showProfileMenu}
        onClose={() => setShowProfileMenu(false)}
        profile={profileData}
        onOpenSettings={() => {
          setShowProfileMenu(false);
          setShowSettings(true);
        }}
      />

      {/* Settings Dialog */}
      <SettingsDialog
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </header>
  );
};

export default DashboardHeader;
