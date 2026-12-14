
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Search, Filter, Download } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  full_name: string | null;
  grade: string | null;
  attendance_present: number | null;
  attendance_absent: number | null;
  role: string;
  profile_picture: string | null;
}

// Main component
const AdminStudents = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  
  // Fetch profiles from Supabase - only students who have purchased courses
  const { data: students, isLoading, error } = useQuery({
    queryKey: ['admin-students-with-purchases'],
    queryFn: async () => {
      try {
        // First, get all unique user IDs who have purchased courses
        const { data: purchasedCourseUsers, error: purchasedError } = await supabase
          .from('purchased_courses')
          .select('user_id');

        if (purchasedError) {
          toast({
            title: "Error fetching purchased courses",
            description: purchasedError.message,
            variant: "destructive"
          });
          throw purchasedError;
        }

        // Get unique user IDs
        const userIdsWithPurchases = purchasedCourseUsers 
          ? [...new Set(purchasedCourseUsers.map(pc => pc.user_id))]
          : [];

        if (userIdsWithPurchases.length === 0) {
          return [] as Profile[];
        }

        // Fetch profiles for users who have purchased courses
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .in('id', userIdsWithPurchases)
          .order('created_at', { ascending: false });

        if (error) {
          toast({
            title: "Error fetching students",
            description: error.message,
            variant: "destructive"
          });
          throw error;
        }
        
        console.log("Fetched student data (with purchases):", data);
        return data as Profile[];
      } catch (error) {
        console.error("Error fetching student profiles with purchases:", error);
        return [] as Profile[];
      }
    }
  });

  // Fetch attendance data for each student
  const { data: attendanceData } = useQuery({
    queryKey: ['students-attendance', students?.map(s => s.id)],
    queryFn: async () => {
      if (!students || students.length === 0) return {};
      
      const userIds = students.map(s => s.id);
      const { data, error } = await supabase
        .from('attendance')
        .select('user_id, status')
        .in('user_id', userIds);

      if (error) {
        console.error('Error fetching attendance:', error);
        return {};
      }

      // Group attendance by user_id
      const attendanceByUser: Record<string, { present: number; absent: number }> = {};
      data?.forEach(record => {
        if (!attendanceByUser[record.user_id]) {
          attendanceByUser[record.user_id] = { present: 0, absent: 0 };
        }
        if (record.status === 'present') {
          attendanceByUser[record.user_id].present++;
        } else if (record.status === 'absent') {
          attendanceByUser[record.user_id].absent++;
        }
      });

      return attendanceByUser;
    },
    enabled: !!students && students.length > 0
  });

  // Filter by name
  const filteredStudents = (students || []).filter(student =>
    (student.full_name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get the student's initials for avatar fallback
  const getInitials = (name?: string | null) => {
    if (!name) return 'ST';
    return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <AdminLayout>
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Student Profiles</h1>
          <p className="text-gray-600 text-sm mt-1">Students who have purchased courses</p>
        </div>
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="search"
              placeholder="Search student profiles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 w-full"
            />
          </div>
          <Button variant="outline" className="flex gap-2">
            <Filter className="w-4 h-4" />
            <span className="hidden md:inline">Filter</span>
          </Button>
          <Button variant="outline" className="flex gap-2">
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">Export</span>
          </Button>
        </div>
      </header>

      {/* Students table */}
      <div className="bg-white rounded-lg overflow-hidden border border-gray-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Avatar</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Attendance</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-500">
                    Loading students with course purchases...
                  </td>
                </tr>
              )}
              {error && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-red-500">
                    Could not load students. Please try again later.
                  </td>
                </tr>
              )}
              {!isLoading && !error && filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center">
                    <p className="text-gray-500">No students with course purchases found matching your search.</p>
                  </td>
                </tr>
              )}
              {!isLoading && !error && filteredStudents.map((student) => {
                const attendance = attendanceData?.[student.id] || { present: 0, absent: 0 };
                return (
                  <tr key={student.id} className="border-b border-gray-100 last:border-b-0">
                    <td className="py-3 px-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={student.profile_picture || undefined} alt={student.full_name || 'Student'} />
                        <AvatarFallback className="bg-brand-purple text-white text-sm">
                          {getInitials(student.full_name)}
                        </AvatarFallback>
                      </Avatar>
                    </td>
                    <td className="py-3 px-4 text-sm font-medium">{student.full_name ?? 'N/A'}</td>
                    <td className="py-3 px-4 text-sm">
                      <div className="flex gap-4">
                        <span className="text-green-600">Present: {attendance.present}</span>
                        <span className="text-red-600">Absent: {attendance.absent}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-brand-purple/10 text-brand-purple border-brand-purple/20 hover:bg-brand-purple hover:text-white"
                        asChild
                      >
                        <Link to={`/admin/students/${student.id}`}>View Profile</Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminStudents;
