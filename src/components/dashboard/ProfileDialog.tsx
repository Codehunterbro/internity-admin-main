
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X, ChevronRight, Pencil } from 'lucide-react';

interface ProfileDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  profile: {
    name: string;
    title?: string;
    username?: string;
    avatar: string;
    stats: {
      pending: number;
      active: number;
      completed: number;
    };
    courses: {
      name: string;
      icon: string;
      progress: string;
    }[];
  };
}

const ProfileDialog: React.FC<ProfileDialogProps> = ({ isOpen, onClose, onOpenSettings, profile }) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-0 gap-0 rounded-xl overflow-hidden">
        <div className="relative">
          <div className="absolute top-2 right-2">
            <button 
              className="rounded-full h-8 w-8 flex items-center justify-center bg-white/80 backdrop-blur-sm"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>
          
          <div className="flex flex-col items-center py-6 px-4 relative">
            <div className="text-center mb-2">
              <h2 className="text-xl font-bold">Profile</h2>
            </div>
            
            <div className="absolute top-6 right-6">
              <button 
                className="rounded-full h-8 w-8 flex items-center justify-center bg-white text-purple-500 shadow-sm border border-gray-100"
                onClick={onOpenSettings}
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
            
            <div className="mb-3">
              <img 
                src={profile.avatar} 
                alt={profile.name} 
                className="h-24 w-24 rounded-full object-cover border-2 border-white shadow"
              />
            </div>
            <h3 className="text-lg font-semibold">{profile.name}</h3>
            <p className="text-sm text-gray-500">{profile.username}</p>
            
            <div className="grid grid-cols-3 gap-4 w-full mt-6 text-center">
              <div className="border-r border-gray-200">
                <div className="font-semibold">{profile.stats.pending}</div>
                <div className="text-xs text-gray-500">pending</div>
              </div>
              <div className="border-r border-gray-200">
                <div className="font-semibold">{profile.stats.active}</div>
                <div className="text-xs text-gray-500">Active</div>
              </div>
              <div>
                <div className="font-semibold">{profile.stats.completed}</div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-100">
            {profile.courses.map((course, idx) => (
              <div key={idx} className="py-4 px-6 flex items-center justify-between border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <img src={course.icon} alt="" className="h-10 w-10 rounded-full" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{course.name}</p>
                    <div className="text-xs text-gray-500">
                      {course.progress}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;
