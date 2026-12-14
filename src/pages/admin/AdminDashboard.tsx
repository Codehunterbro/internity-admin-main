
import { useCallback, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/card';
import { Users, Calendar, DollarSign, ArrowUp, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import AttendanceGraph from '@/components/admin/AttendanceGraph';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardStats, setDashboardStats] = useState({
    totalEnrolledStudents: 0, // Changed from totalLearners
    courseCount: 0,
    totalEarnings: 0,
    students: []
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Fetch enrolled students count (students who have purchased courses)
      const {
        data: purchasedCourseUsers,
        error: purchasedError
      } = await supabase.from('purchased_courses').select('user_id');

      let enrolledStudentsCount = 0;
      if (purchasedCourseUsers && !purchasedError) {
        // Get unique user IDs who have purchased courses
        const uniqueUserIds = [...new Set(purchasedCourseUsers.map(pc => pc.user_id))];
        enrolledStudentsCount = uniqueUserIds.length;
      }

      // Fetch course count
      const {
        count: courseCount,
        error: courseError
      } = await supabase.from('courses').select('*', {
        count: 'exact',
        head: true
      });

      // Fetch earnings data and calculate total using transaction-based approach for combo purchases
      const {
        data: earningsData,
        error: earningsError
      } = await supabase.from('earnings').select('amount, transaction_id, user_id, purchased_at').eq('payment_status', 'completed');

      // Calculate total earnings using transaction_id to handle combo purchases correctly
      let totalEarnings = 0;
      if (earningsData && earningsData.length > 0) {
        const uniqueTransactions = new Map();
        
        earningsData.forEach(earning => {
          // Use transaction_id as primary key, fallback to user_id + timestamp for unique identification
          const transactionKey = earning.transaction_id || `${earning.user_id}-${earning.purchased_at}`;
          
          // Only count each unique transaction once
          if (!uniqueTransactions.has(transactionKey)) {
            uniqueTransactions.set(transactionKey, earning.amount || 0);
          }
        });
        
        // Sum up all unique transactions
        totalEarnings = [...uniqueTransactions.values()].reduce((sum, amount) => sum + amount, 0);
      }

      // Fetch student profile data - only those who have purchased courses
      const userIdsWithPurchases = purchasedCourseUsers ? [...new Set(purchasedCourseUsers.map(pc => pc.user_id))] : [];
      let studentData = [];
      if (userIdsWithPurchases.length > 0) {
        const {
          data: studentsWithPurchases,
          error: studentError
        } = await supabase.from('profiles').select('id, full_name, profile_picture, grade').eq('role', 'user').in('id', userIdsWithPurchases).limit(7);
        studentData = studentsWithPurchases;
        if (studentError) {
          console.error("Error fetching student profiles:", studentError);
        }
      }

      // Fetch attendance data for each student
      const formattedStudents = await Promise.all((studentData || []).map(async (student) => {
        const { data: attendanceData } = await supabase
          .from('attendance')
          .select('status')
          .eq('user_id', student.id);

        const presentCount = attendanceData?.filter(a => a.status === 'present').length || 0;
        const absentCount = attendanceData?.filter(a => a.status === 'absent').length || 0;

        return {
          id: student.id,
          name: student.full_name || 'Unknown Student',
          grade: student.grade || 'N/A',
          verified: true,
          attendancePresent: presentCount,
          attendanceAbsent: absentCount,
          avatar: student.profile_picture || '/lovable-uploads/c9d667b7-686c-4bee-ba47-a5512254f3b0.png'
        };
      }));

      // Update state with fetched data
      setDashboardStats({
        totalEnrolledStudents: enrolledStudentsCount, // Updated field name
        courseCount: courseCount || 0,
        totalEarnings: totalEarnings,
        students: formattedStudents
      });
      
      if (purchasedError || courseError || earningsError) {
        console.error("Error fetching dashboard data:", {
          purchasedError,
          courseError,
          earningsError
        });
        toast.error("Some dashboard data could not be loaded");
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast.error("Failed to load dashboard statistics");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLaunchCourse = useCallback(() => {
    navigate('/admin/courses/new');
  }, [navigate]);

  // Sample course cards data
  const courseCards = [{
    id: 1,
    title: "Python",
    image: "/lovable-uploads/4dad4ec5-e53a-41e3-9383-299081418bf5.png"
  }, {
    id: 2,
    title: "Web Development",
    image: "/lovable-uploads/5004c9c4-bd35-4958-98f9-5c3ed8d308d2.png"
  }, {
    id: 3,
    title: "UI / UX",
    image: "/lovable-uploads/4dad4ec5-e53a-41e3-9383-299081418bf5.png"
  }];

  return (
    <AdminLayout>
      <div className="p-6 space-y-8">
        <header>
          <h1 className="text-2xl font-bold">Hello Ayush !</h1>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard 
            icon={<Users className="h-6 w-6 text-brand-purple" />} 
            title="Total Enrolled Students" 
            value={isLoading ? "Loading..." : `${dashboardStats.totalEnrolledStudents.toLocaleString()}`} 
            change="+34.54%" 
            avatars={["/lovable-uploads/c9d667b7-686c-4bee-ba47-a5512254f3b0.png", "/lovable-uploads/c9d667b7-686c-4bee-ba47-a5512254f3b0.png", "/lovable-uploads/c9d667b7-686c-4bee-ba47-a5512254f3b0.png"]} 
            isLoading={isLoading} 
          />
          <StatCard 
            icon={<Calendar className="h-6 w-6 text-brand-purple" />} 
            title="Course Count" 
            value={isLoading ? "Loading..." : `${dashboardStats.courseCount}`} 
            change="+34.54%" 
            avatars={[]} 
            isLoading={isLoading} 
          />
          <StatCard 
            icon={<DollarSign className="h-6 w-6 text-brand-purple" />} 
            title="Earnings" 
            value={isLoading ? "Loading..." : `₹${dashboardStats.totalEarnings.toLocaleString('en-IN')}`} 
            change="+34.54%" 
            avatars={[]} 
            isLoading={isLoading} 
          />
        </div>

        {/* Analytics Chart with Date Range Filter */}
        <AttendanceGraph />

        {/* Student Profile */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Student Profile (Students with Course Purchases)</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-500 text-sm">
                  <th className="pb-3 font-medium">Avatar</th>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Grade</th>
                  <th className="pb-3 font-medium">Verified</th>
                  <th className="pb-3 font-medium">Attendance Count</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4">Loading student data...</td>
                  </tr>
                ) : dashboardStats.students.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4">No students with course purchases found</td>
                  </tr>
                ) : (
                  dashboardStats.students.map((student, idx) => (
                    <tr key={idx} className="border-t border-gray-100">
                      <td className="py-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={student.avatar} alt={student.name} />
                          <AvatarFallback className="bg-brand-purple text-white text-xs">
                            {student.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                      </td>
                      <td className="py-3 text-gray-700">{student.name}</td>
                      <td className="py-3">
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                          {student.grade}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                          <ArrowUp className="w-3 h-3 text-green-700" />
                        </div>
                      </td>
                      <td className="py-3 text-gray-700">
                        <span className="text-green-600">Present: {student.attendancePresent}</span>
                        <span className="text-red-600 ml-2">Absent: {student.attendanceAbsent}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center mt-6">
            <Button variant="outline" className="bg-purple-100 text-purple-700 border-none hover:bg-purple-200">
              View More Detail
            </Button>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

// Stat Card Component
const StatCard = ({
  icon,
  title,
  value,
  change,
  avatars = [],
  isLoading = false
}) => {
  return (
    <Card className="p-4">
      <div className="flex justify-between items-start mb-3">
        <div className="p-2 rounded-lg bg-purple-100">
          {icon}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-xl font-bold">{value}</p>
      </div>
      {avatars.length > 0 && (
        <div className="mt-3 flex -space-x-2">
          {avatars.map((avatar, idx) => (
            <Avatar key={idx} className="w-6 h-6 border-2 border-white">
              <AvatarImage src={avatar} alt={`Avatar ${idx + 1}`} />
              <AvatarFallback className="text-xs">A</AvatarFallback>
            </Avatar>
          ))}
        </div>
      )}
    </Card>
  );
};

export default AdminDashboard;
