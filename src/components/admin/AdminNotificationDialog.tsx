
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash } from 'lucide-react';

interface AdminNotificationDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Sample notification data
const notifications = [
  {
    id: '1',
    title: 'Edward has an invoice, waiting for review',
    description: 'This customer is inside the superstore categories',
    time: '2 min ago',
  },
  {
    id: '2',
    title: 'New course enrollment: Data Analytics',
    description: 'A student has enrolled in your course',
    time: '2 min ago',
  },
  {
    id: '3',
    title: 'Assignment submitted for review',
    description: 'Module 2 assignment needs your review',
    time: '2 min ago',
  },
  {
    id: '4',
    title: 'New support query',
    description: 'A student has a question about Module 3',
    time: '2 min ago',
  },
  {
    id: '5',
    title: 'Content update required',
    description: 'Please update the Python module with new resources',
    time: '2 min ago',
  },
];

const AdminNotificationDialog = ({ isOpen, onClose }: AdminNotificationDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className="py-4 border-b border-gray-100 last:border-0"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
                    <span>E</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">{notification.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {notification.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {notification.time}
                    </p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-red-500">
                  <Trash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminNotificationDialog;
