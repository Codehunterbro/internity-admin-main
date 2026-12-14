
import { useState } from 'react';
import Sidebar from './Sidebar';
import DashboardHeader from './DashboardHeader';
import NotificationDialog from '../dashboard/NotificationDialog';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  // Sample notifications
  const notifications = [
    {
      id: '1',
      title: 'New assignment added',
      description: 'UI/UX Module 2 has a new assignment',
      time: '2h ago',
    },
    {
      id: '2',
      title: 'Deadline reminder',
      description: 'Python assignment due in 24 hours',
      time: '5h ago',
    },
    {
      id: '3',
      title: 'Live session scheduled',
      description: 'Web Development Q&A at 3PM tomorrow',
      time: '1d ago',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Desktop always visible, mobile shown based on state */}
      <div className={`fixed inset-y-0 left-0 z-50 lg:relative lg:flex transform transition-transform duration-300 ease-in-out ${
        isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <Sidebar />
      </div>
      
      {/* Mobile overlay when sidebar is open */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleMobileSidebar}
        ></div>
      )}
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader 
          onToggleSidebar={toggleMobileSidebar} 
          onOpenNotifications={() => setIsNotificationOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Notification Dialog */}
      <NotificationDialog 
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
      />
    </div>
  );
};

export default DashboardLayout;
