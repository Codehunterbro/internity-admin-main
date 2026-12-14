
import { Card } from '@/components/ui/card';
import ResourceManager from './ResourceManager';

interface ResourcesTabProps {
  lessonId: string | null;
  moduleId: string | null;
  weekId?: string | null;
}

const ResourcesTab = ({
  lessonId,
  moduleId,
  weekId
}: ResourcesTabProps) => {
  
  if (!lessonId || !moduleId) {
    return (
      <Card className="p-6 border border-indigo-200 shadow-sm">
        <div className="text-center text-gray-500 py-8">
          Please save the lesson first before adding resources.
        </div>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      <ResourceManager 
        lessonId={lessonId || ''}
      />
    </div>
  );
};

export default ResourcesTab;
