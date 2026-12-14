
import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, PencilLine, Clock, PlusCircle, Trash2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const AdminCourseDetails = () => {
  const { courseId } = useParams();
  const [activeTab, setActiveTab] = useState("modules");
  const [showAddModuleDialog, setShowAddModuleDialog] = useState(false);
  
  // Course data (would come from API in real app)
  const courseData = {
    id: courseId,
    title: "Data Analytics",
    price: "$10,587",
    duration: "8 months",
    enrolled: "2.4k",
    image: "/lovable-uploads/436909e6-61b3-49c7-951c-9031f6b13e25.png"
  };
  
  // Modules data
  const modules = [
    { id: 1, title: "MODULE 1" },
    { id: 2, title: "MODULE 2" },
    { id: 3, title: "MODULE 3" }
  ];

  // Module content (weeks)
  const moduleContent = [
    { id: 1, title: "Week 1", type: "week" },
    { id: 2, title: "Week 2", type: "week" },
    { id: 3, title: "Week 3", type: "week" },
    { id: 4, title: "Week 4", type: "week" },
    { id: 5, title: "MINOR PROJECT", type: "project" }
  ];

  // Assignments
  const assignments = [
    { 
      id: 1,
      title: "Redesign doord app to increase customer interest",
      description: "Create a Wireframe for a Mobile App - Design a basic wireframe using Figma or Adobe XD",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "active"
    },
    { 
      id: 2,
      title: "Redesign doord app to increase customer interest",
      description: "Create a Wireframe for a Mobile App - Design a basic wireframe using Figma or Adobe XD",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "active"
    }
  ];

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link to="/admin/courses" className="inline-flex items-center text-sm text-gray-500 hover:text-brand-purple mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Courses
        </Link>
        
        {/* Course header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <h1 className="text-3xl font-bold">{courseData.title}</h1>
            <Button variant="ghost" size="sm" className="ml-2">
              <PencilLine className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="h-4 w-4 mr-1" /> {courseData.duration}
            </div>
            <div className="text-xl font-bold text-brand-purple">{courseData.price}</div>
          </div>
        </div>
      </div>

      {/* Course content tabs */}
      <Tabs defaultValue="modules" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="modules">Modules</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        
        {/* Modules tab */}
        <TabsContent value="modules" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold uppercase">MODULES</h2>
            
            <Dialog open={showAddModuleDialog} onOpenChange={setShowAddModuleDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="text-xs">
                  <PlusCircle className="h-4 w-4 mr-1" /> Add Module
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Module</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label htmlFor="module-title" className="text-sm font-medium">Module Title</label>
                    <Input id="module-title" placeholder="Enter module title" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="module-description" className="text-sm font-medium">Description (Optional)</label>
                    <Textarea id="module-description" placeholder="Enter module description" />
                  </div>
                  <Button className="w-full bg-brand-purple hover:bg-brand-purple/90" onClick={() => setShowAddModuleDialog(false)}>
                    Create Module
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {modules.map(module => (
              <div key={module.id} className="bg-white rounded-lg overflow-hidden border border-gray-100">
                <div className="flex items-center justify-between p-4 bg-purple-50">
                  <h3 className="font-semibold">{module.title}</h3>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <PencilLine className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="p-4 space-y-2">
                  {moduleContent.map(content => (
                    <div 
                      key={content.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-purple-50"
                    >
                      <div className="flex items-center">
                        {content.type === 'week' ? (
                          <div className="w-6 h-6 rounded-full bg-brand-purple text-white flex items-center justify-center text-xs mr-2">
                            {content.id}
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs mr-2">
                            P
                          </div>
                        )}
                        <span>{content.title}</span>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <PencilLine className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  <div className="border-2 border-dashed border-purple-200 rounded-lg p-4 flex items-center justify-center hover:bg-purple-50 cursor-pointer transition-colors">
                    <PlusCircle className="h-5 w-5 text-brand-purple mr-2" />
                    <span className="text-sm text-brand-purple">Add Week or Module</span>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 flex items-center justify-center hover:border-brand-purple hover:bg-brand-purple/5 cursor-pointer transition-colors">
              <PlusCircle className="h-5 w-5 text-brand-purple mr-2" />
              <span className="text-sm">Add New Module</span>
            </div>
          </div>
        </TabsContent>
        
        {/* Assignments tab */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold uppercase">ASSIGNMENTS</h2>
            <Button size="sm" className="text-xs">
              <PlusCircle className="h-4 w-4 mr-1" /> Create Assignment
            </Button>
          </div>
          
          <div className="space-y-4">
            <div className="bg-white rounded-lg overflow-hidden border border-gray-100">
              {/* Tabs for history and create */}
              <div className="flex border-b border-gray-200">
                <button className="flex-1 py-3 border-b-2 border-brand-purple text-brand-purple font-medium text-center">
                  History
                </button>
                <button className="flex-1 py-3 text-gray-500 font-medium text-center">
                  Create
                </button>
              </div>
              
              {/* Assignment list */}
              <div className="p-4 space-y-4">
                {assignments.map(assignment => (
                  <div key={assignment.id} className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium mb-1">{assignment.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{assignment.description}</p>
                    
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-xs text-gray-500">Deadline</div>
                        <div className="text-sm font-medium">{assignment.deadline}</div>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="bg-brand-purple/10 text-brand-purple border-brand-purple/20 hover:bg-brand-purple hover:text-white">
                          check
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 flex items-center justify-center hover:border-brand-purple hover:bg-brand-purple/5 cursor-pointer transition-colors">
                  <PlusCircle className="h-5 w-5 text-brand-purple mr-2" />
                  <span className="text-sm">Create New Assignment</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
        
        {/* Settings tab */}
        <TabsContent value="settings" className="space-y-4">
          <div className="bg-white rounded-lg overflow-hidden border border-gray-100 p-6">
            <h2 className="font-semibold text-xl mb-6">Course Settings</h2>
            
            <div className="space-y-6 max-w-2xl">
              <div className="space-y-2">
                <label htmlFor="course-title" className="text-sm font-medium">Course Title</label>
                <Input id="course-title" defaultValue={courseData.title} />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="course-desc" className="text-sm font-medium">Description</label>
                <Textarea id="course-desc" rows={4} placeholder="Enter course description" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="course-price" className="text-sm font-medium">Price ($)</label>
                  <Input id="course-price" defaultValue="10587" type="number" />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="course-duration" className="text-sm font-medium">Duration (months)</label>
                  <Input id="course-duration" defaultValue="8" type="number" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Course Thumbnail</label>
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                  <div className="mb-4">
                    <img 
                      src={courseData.image} 
                      alt={courseData.title} 
                      className="h-40 mx-auto object-contain" 
                    />
                  </div>
                  <Button variant="outline">Change Image</Button>
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <Button variant="outline">Cancel</Button>
                <Button className="bg-brand-purple hover:bg-brand-purple/90">Save Changes</Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminCourseDetails;
