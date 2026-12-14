
import { useState, useMemo } from 'react';
import { format, startOfToday, endOfToday, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker } from '@/components/ui/date-picker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FilterIcon, 
  ChevronDown, 
  Calendar as CalendarIcon, 
  Clock,
  ChevronRight,
  ChevronLeft,
  ListIcon,
  MonitorIcon
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Assignments = () => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState("all");
  const [timeFilter, setTimeFilter] = useState<string | undefined>('today');
  const [mockTestTab, setMockTestTab] = useState("completed");
  
  // Mock data for the calendar
  const currentMonth = 'March 2024';
  const currentDay = 7; // Thursday
  const calendarDays = [
    { day: "Mon", date: 4 },
    { day: "Tue", date: 5 },
    { day: "Wed", date: 6 },
    { day: "Thu", date: 7, active: true },
    { day: "Fri", date: 8 },
    { day: "Sat", date: 9 },
    { day: "Sun", date: 10 },
  ];
  
  // Mock scheduled assignments
  const scheduledAssignments = [
    {
      time: "9:00",
      title: "Temperature Converter (Celsius to Fahrenheit & vice versa)",
      course: "Python",
      color: "bg-indigo-500"
    },
    {
      time: "3:45",
      title: "Student Grade Management System",
      course: "Java",
      color: "bg-indigo-500"
    }
  ];
  
  // Mock test data
  const mockTests = [
    {
      id: 1,
      title: "Graphic test",
      description: "Visual Performance Evaluation",
      date: "Wed, 20 Apr",
      time: "11AM - 11:45AM",
      progress: 60,
      status: "completed"
    },
    {
      id: 2,
      title: "Graphic test",
      description: "Visual Performance Evaluation",
      date: "Wed, 20 Apr",
      time: "11AM - 11:45AM",
      progress: 0,
      status: "upcoming",
      countdownText: "Going live in 3h 56m 43s"
    },
    {
      id: 3,
      title: "Graphic test",
      description: "Visual Performance Evaluation",
      date: "Wed, 20 Apr",
      time: "11AM - 11:45AM",
      status: "live"
    }
  ];
  
  // Mock data for assignments
  const allAssignments = [
    {
      id: 1,
      type: "UI/UX Design",
      title: "Redesign doord app to increase customer interest",
      description: "Create a Wireframe for a Mobile App - Design a basic wireframe using Figma or Adobe XD",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "PENDING",
      date: new Date(2024, 2, 16) // March 16, 2024
    },
    {
      id: 2,
      type: "Python",
      title: "Weather App (API Integration)",
      description: "Fetch real-time weather data using an API like OpenWeatherMap",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "DONE",
      date: new Date(2024, 2, 16) // March 16, 2024
    },
    {
      id: 3,
      type: "Web development",
      title: "Blog Platform (CRUD Operations)",
      description: "Develop a simple blog where users can create, edit, and delete posts using Django/Flask or Node.js.",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "DONE",
      date: new Date(2024, 2, 18) // March 18, 2024
    },
    {
      id: 4,
      type: "Java",
      title: "E-commerce Product Management",
      description: "Create a Java application to manage products with CRUD operations",
      deadline: "Wed, 10 Mar",
      dueDate: "Wed, 05 Mar",
      status: "PENDING",
      date: new Date(2024, 2, 20) // March 20, 2024
    }
  ];

  // Filter assignments based on selected date, tab, and time filter
  const filteredAssignments = useMemo(() => {
    let filtered = allAssignments;
    
    // If there's a time filter, apply it
    if (timeFilter) {
      const today = new Date();
      
      if (timeFilter === 'today') {
        filtered = filtered.filter(assignment => 
          isWithinInterval(assignment.date, {
            start: startOfToday(),
            end: endOfToday()
          })
        );
      } else if (timeFilter === 'this-week') {
        filtered = filtered.filter(assignment => 
          isWithinInterval(assignment.date, {
            start: startOfWeek(today, { weekStartsOn: 1 }),
            end: endOfWeek(today, { weekStartsOn: 1 })
          })
        );
      } else if (timeFilter === 'this-month') {
        filtered = filtered.filter(assignment => 
          isWithinInterval(assignment.date, {
            start: startOfMonth(today),
            end: endOfMonth(today)
          })
        );
      }
    } 
    // If no time filter but date is selected, filter by exact date
    else if (date) {
      filtered = filtered.filter(assignment => 
        format(assignment.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );
    }
    
    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter(assignment => {
        if (activeTab === "ongoing") return assignment.status === "PENDING";
        if (activeTab === "done") return assignment.status === "DONE";
        return true;
      });
    }
    
    return filtered;
  }, [date, activeTab, timeFilter, allAssignments]);
  
  // Extract all dates that have assignments for highlighting in the calendar
  const assignmentDates = useMemo(() => {
    return allAssignments.map(assignment => assignment.date);
  }, [allAssignments]);

  const handleFilterChange = (filter: string) => {
    setTimeFilter(filter);
  };

  const getFilterLabel = () => {
    if (timeFilter === 'today') return 'Today';
    if (timeFilter === 'this-week') return 'This Week';
    if (timeFilter === 'this-month') return 'This Month';
    return 'All Time';
  };

  // Filter mock tests based on selected tab
  const filteredMockTests = useMemo(() => {
    return mockTests.filter(test => {
      if (mockTestTab === "completed") return test.status === "completed";
      if (mockTestTab === "active") return test.status === "live";
      if (mockTestTab === "upcoming") return test.status === "upcoming";
      return true;
    });
  }, [mockTestTab, mockTests]);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold mb-1">Assignments</h1>
            <p className="text-muted-foreground">Track and manage your learning assignments</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                {getFilterLabel()}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuRadioGroup value={timeFilter || "all-time"} onValueChange={(value) => handleFilterChange(value === "all-time" ? undefined : value)}>
                <DropdownMenuRadioItem value="all-time">All Time</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="today">Today</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="this-week">This Week</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="this-month">This Month</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column - Calendar & Scheduled Assignments */}
          <div className="md:col-span-1 space-y-6">
            <Card>
              <CardContent className="p-5">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-lg">{currentMonth}</h3>
                  <div className="flex space-x-2">
                    <button className="p-1 rounded-md bg-gray-100">
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button className="p-1 rounded-md bg-gray-100">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-7 gap-1 mb-5">
                  {calendarDays.map((day, idx) => (
                    <div key={idx} className="text-center">
                      <p className="text-xs text-gray-500 mb-1">{day.day}</p>
                      <div className={`rounded-md py-2 ${day.active ? 'bg-purple-500 text-white' : 'bg-gray-100'}`}>
                        {day.date}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8">
                  <h3 className="font-bold text-lg mb-4">Assignments</h3>
                  <div className="space-y-4">
                    {scheduledAssignments.map((assignment, idx) => (
                      <div key={idx} className="flex">
                        <div className="text-right mr-4 min-w-[40px]">
                          <span className="text-sm font-medium">{assignment.time}</span>
                        </div>
                        <div className="relative flex-1">
                          <div className={`absolute left-0 top-1 w-1 h-[calc(100%-4px)] ${assignment.color} rounded-full`}></div>
                          <div className="pl-4">
                            <div className="text-xs text-purple-600 mb-0.5">{assignment.course}</div>
                            <p className="text-sm">{assignment.title}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Mock Tests */}
            <Card>
              <CardContent className="p-5">
                <h3 className="font-bold text-lg mb-4">Mock Tests</h3>
                <div className="mb-4 border-b">
                  <div className="flex space-x-4 mb-2">
                    <button
                      className={`pb-2 text-sm ${
                        mockTestTab === "completed" 
                          ? "text-purple-600 border-b-2 border-purple-600 font-medium" 
                          : "text-gray-500"
                      }`}
                      onClick={() => setMockTestTab("completed")}
                    >
                      Completed
                    </button>
                    <button
                      className={`pb-2 text-sm ${
                        mockTestTab === "active" 
                          ? "text-purple-600 border-b-2 border-purple-600 font-medium" 
                          : "text-gray-500"
                      }`}
                      onClick={() => setMockTestTab("active")}
                    >
                      Active
                    </button>
                    <button
                      className={`pb-2 text-sm ${
                        mockTestTab === "upcoming" 
                          ? "text-purple-600 border-b-2 border-purple-600 font-medium" 
                          : "text-gray-500"
                      }`}
                      onClick={() => setMockTestTab("upcoming")}
                    >
                      Upcoming
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {filteredMockTests.map((test) => (
                    <div key={test.id} className="border rounded-lg p-3">
                      <h4 className="font-medium text-base">{test.title}</h4>
                      <p className="text-sm text-gray-500 mb-2">{test.description}</p>
                      
                      <div className="flex items-center gap-x-2 mb-2">
                        <div className="flex items-center gap-x-1">
                          <CalendarIcon className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-500">{test.date}</span>
                        </div>
                        {test.status === "live" ? (
                          <span className="text-xs text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full">LIVE</span>
                        ) : test.status === "upcoming" && test.countdownText ? (
                          <span className="text-xs text-gray-500 flex items-center">
                            <Clock className="h-3 w-3 text-red-500 mr-1" />
                            {test.countdownText}
                          </span>
                        ) : null}
                      </div>
                      
                      {test.time && (
                        <div className="flex items-center gap-x-1 mb-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-500">{test.time}</span>
                        </div>
                      )}
                      
                      {test.status === "completed" && typeof test.progress === 'number' && (
                        <div className="relative mb-2">
                          <div className="progress-donut flex justify-center">
                            <svg width="60" height="60" viewBox="0 0 60 60">
                              <circle 
                                cx="30" cy="30" r="24" 
                                fill="none" 
                                stroke="#e5e7eb" 
                                strokeWidth="6" 
                              />
                              <circle 
                                cx="30" cy="30" r="24" 
                                fill="none" 
                                stroke={test.progress === 0 ? "#f3f4f6" : "#8b5cf6"} 
                                strokeWidth="6" 
                                strokeDasharray="150.8"
                                strokeDashoffset={150.8 - (150.8 * test.progress / 100)}
                                transform="rotate(-90 30 30)"
                              />
                              <text x="30" y="35" textAnchor="middle" fontSize="12" fontWeight="bold">
                                {test.progress}%
                              </text>
                            </svg>
                          </div>
                        </div>
                      )}
                      
                      {test.status === "completed" || test.status === "upcoming" ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="bg-purple-100 hover:bg-purple-200 text-purple-700 border-purple-200 w-full mt-2"
                        >
                          Check
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Assignments List */}
          <div className="md:col-span-2">
            <Card className="h-full">
              <CardContent className="p-0">
                <Tabs defaultValue="all" className="w-full" onValueChange={(value) => setActiveTab(value)}>
                  <TabsList className="w-full grid grid-cols-3 px-6 pt-6">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="ongoing">Pending</TabsTrigger>
                    <TabsTrigger value="done">Done</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="all" className="px-6 py-4">
                    <div className="space-y-4">
                      {filteredAssignments.length > 0 ? (
                        filteredAssignments.map((assignment) => (
                          <div key={assignment.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start">
                              <div className="flex items-start gap-3">
                                <div className="min-w-10">
                                  <Badge className="bg-white text-black border border-gray-200 font-normal">
                                    {assignment.type}
                                  </Badge>
                                </div>
                                <div>
                                  <h3 className="font-semibold text-base mb-1">{assignment.title}</h3>
                                  <p className="text-sm text-muted-foreground">{assignment.description}</p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end min-w-32">
                                <div className="flex items-center mb-2">
                                  <CalendarIcon className="w-4 h-4 mr-1" />
                                  <span className="text-sm">{assignment.dueDate}</span>
                                </div>
                                <Badge 
                                  className={`${
                                    assignment.status === 'DONE' 
                                      ? 'bg-green-100 text-green-800 border-none' 
                                      : 'bg-yellow-100 text-yellow-800 border-none'
                                  }`}
                                >
                                  {assignment.status}
                                </Badge>
                              </div>
                            </div>
                            <div className="mt-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-muted-foreground">Deadline</p>
                                <p className="font-medium text-sm">{assignment.deadline}</p>
                              </div>
                              {assignment.status === "PENDING" && (
                                <Button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-1 h-auto rounded-full text-sm">
                                  check
                                </Button>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No assignments found for the selected filter
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="ongoing" className="px-6 py-4">
                    <div className="space-y-4">
                      {filteredAssignments.length > 0 ? (
                        filteredAssignments.map((assignment) => (
                          <div key={assignment.id} className="border rounded-lg p-4">
                            {/* Same structure as "all" tab but only showing ongoing assignments */}
                            <div className="flex justify-between items-start">
                              <div className="flex items-start gap-3">
                                <div className="min-w-10">
                                  <Badge className="bg-white text-black border border-gray-200 font-normal">
                                    {assignment.type}
                                  </Badge>
                                </div>
                                <div>
                                  <h3 className="font-semibold text-base mb-1">{assignment.title}</h3>
                                  <p className="text-sm text-muted-foreground">{assignment.description}</p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end min-w-32">
                                <div className="flex items-center mb-2">
                                  <CalendarIcon className="w-4 h-4 mr-1" />
                                  <span className="text-sm">{assignment.dueDate}</span>
                                </div>
                                <Badge className="bg-yellow-100 text-yellow-800 border-none">
                                  {assignment.status}
                                </Badge>
                              </div>
                            </div>
                            <div className="mt-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-muted-foreground">Deadline</p>
                                <p className="font-medium text-sm">{assignment.deadline}</p>
                              </div>
                              <Button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-1 h-auto rounded-full text-sm">
                                check
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No pending assignments found
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="done" className="px-6 py-4">
                    <div className="space-y-4">
                      {filteredAssignments.length > 0 ? (
                        filteredAssignments.map((assignment) => (
                          <div key={assignment.id} className="border rounded-lg p-4">
                            {/* Same structure as other tabs but only showing completed assignments */}
                            <div className="flex justify-between items-start">
                              <div className="flex items-start gap-3">
                                <div className="min-w-10">
                                  <Badge className="bg-white text-black border border-gray-200 font-normal">
                                    {assignment.type}
                                  </Badge>
                                </div>
                                <div>
                                  <h3 className="font-semibold text-base mb-1">{assignment.title}</h3>
                                  <p className="text-sm text-muted-foreground">{assignment.description}</p>
                                </div>
                              </div>
                              <div className="flex flex-col items-end min-w-32">
                                <div className="flex items-center mb-2">
                                  <CalendarIcon className="w-4 h-4 mr-1" />
                                  <span className="text-sm">{assignment.dueDate}</span>
                                </div>
                                <Badge className="bg-green-100 text-green-800 border-none">
                                  {assignment.status}
                                </Badge>
                              </div>
                            </div>
                            <div className="mt-4 flex justify-between items-center">
                              <div>
                                <p className="text-xs text-muted-foreground">Deadline</p>
                                <p className="font-medium text-sm">{assignment.deadline}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No completed assignments found
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Assignments;
