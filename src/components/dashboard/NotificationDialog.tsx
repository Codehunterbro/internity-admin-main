
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { X, Bell, Filter } from 'lucide-react';

interface NotificationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: {
    id: string;
    title: string;
    description: string;
    time: string;
    avatar?: string;
  }[];
}

const NotificationDialog: React.FC<NotificationDialogProps> = ({ isOpen, onClose, notifications }) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-0 gap-0">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="text-purple-500 h-5 w-5" />
            <DialogTitle className="text-lg font-semibold">Notification</DialogTitle>
          </div>
          <Filter className="h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        </div>
        
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <span className="font-medium">Result (238)</span>
          </div>
        </div>
        
        <div className="overflow-y-auto max-h-[70vh]">
          {notifications.map((notification) => (
            <div key={notification.id} className="border-b border-gray-100">
              <div className="p-4 hover:bg-gray-50">
                <div className="flex gap-3">
                  <div className="flex-shrink-0">
                    <div className="bg-gray-200 h-10 w-10 rounded-full flex items-center justify-center text-gray-500">
                      <Bell className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 mb-0.5">{notification.title}</p>
                    <p className="text-xs text-gray-500">{notification.description}</p>
                  </div>
                  <div className="text-xs text-gray-400">
                    {notification.time}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationDialog;
