
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, FileText } from 'lucide-react';

interface CourseCardProps {
  id: number;
  title: string;
  image: string;
  instructor?: string;
  progress?: number;
  totalLessons: number;
  completedLessons: number;
  duration: string;
  certificate?: boolean;
}

const CourseCard = ({
  id,
  title,
  image,
  completedLessons,
  totalLessons,
  duration,
}: CourseCardProps) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Course image */}
      <div className="relative h-48 overflow-hidden">
        <div className={`image-wrapper ${isImageLoaded ? 'image-loaded' : 'image-loading'}`}>
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
            onLoad={() => setIsImageLoaded(true)}
            loading="lazy"
          />
        </div>
      </div>
      
      {/* Course content */}
      <div className="p-4 flex-grow flex flex-col">
        <div className="mb-3">
          <h3 className="text-lg font-medium text-left">{title}</h3>
          <div className="flex flex-col items-start text-xs text-gray-500 mt-2">
            <div className="bg-purple-50 text-purple-800 px-2 py-1 rounded-md mb-1">
              Lecture - {completedLessons}/{totalLessons}
            </div>
            <div className="bg-purple-50 text-purple-800 px-2 py-1 rounded-md">
              Duration - {duration}
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2 mt-auto">
          <Link 
            to={`/learn/course/${id}/lesson/1`} 
            className="flex-1 bg-brand-purple hover:bg-brand-purple-hover text-white py-2 px-4 rounded-md flex items-center justify-center text-sm font-medium transition-colors"
          >
            <Play className="h-4 w-4 mr-1" />
            <span>Lectures</span>
          </Link>
          <button className="flex-1 border border-brand-purple text-brand-purple hover:bg-purple-50 py-2 px-4 rounded-md flex items-center justify-center text-sm font-medium transition-colors">
            <FileText className="h-4 w-4 mr-1" />
            <span>Notes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
