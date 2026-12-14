
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  DollarSign, 
  Bell, 
  LogOut,
  Menu,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import AdminNotificationDialog from './AdminNotificationDialog';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const location = useLocation();

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  const navLinks = [
    { icon: LayoutDashboard, text: 'Dashboard', path: '/admin' },
    { icon: BookOpen, text: 'Courses', path: '/admin/courses' },
    { icon: Users, text: 'Students', path: '/admin/students' },
    { icon: FileText, text: 'Project Submissions', path: '/admin/project-submissions' },
    { icon: DollarSign, text: 'Earnings', path: '/admin/earnings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Desktop always visible, mobile shown based on state */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out transform ${
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6">
          <Link to="/admin" className="flex items-center">
            <span className="text-3xl font-bold text-brand-purple">INTERNITY</span>
          </Link>
        </div>

        {/* Navigation */}
        <div className="mt-4 flex flex-col flex-grow">
          <div className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Overview
          </div>
          <nav className="mt-2 flex-1 px-2 space-y-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center px-4 py-3 text-sm rounded-lg transition-colors ${
                    isActive
                      ? 'bg-brand-purple/10 text-brand-purple font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <link.icon className="h-5 w-5 mr-3" />
                  {link.text}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-brand-purple/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-brand-purple" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">Ayush Jaiswal</p>
              <p className="text-xs text-gray-500">Admin Manager</p>
            </div>
          </div>

          <Link to="/login" className="mt-4 flex items-center px-4 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100">
            <LogOut className="h-5 w-5 mr-3" />
            Log out
          </Link>
        </div>
      </div>

      {/* Mobile overlay when sidebar is open */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleMobileSidebar}
        ></div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:pl-64">
        {/* Top header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 sticky top-0 z-30">
          <div className="flex-1 flex items-center">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMobileSidebar}
              className="mr-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notification icon */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setIsNotificationOpen(true)}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
          {children}
        </main>
      </div>

      {/* Notification Dialog */}
      <AdminNotificationDialog
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />
    </div>
  );
};

export default AdminLayout;
