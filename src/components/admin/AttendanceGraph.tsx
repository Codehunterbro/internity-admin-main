import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
interface AttendanceGraphProps {
  className?: string;
}
const AttendanceGraph = ({
  className
}: AttendanceGraphProps) => {
  const [chartFilter, setChartFilter] = useState("week");
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({
    from: undefined,
    to: undefined
  });
  const [filteredData, setFilteredData] = useState<any[]>([]);

  // Weekly data (includes both present and absent)
  const weeklyData = [{
    name: 'Sat',
    present: 30,
    absent: 10
  }, {
    name: 'Sun',
    present: 40,
    absent: 5
  }, {
    name: 'Mon',
    present: 45,
    absent: 8
  }, {
    name: 'Tue',
    present: 35,
    absent: 12
  }, {
    name: 'Wed',
    present: 55,
    absent: 7
  }, {
    name: 'Thu',
    present: 40,
    absent: 15
  }, {
    name: 'Fri',
    present: 50,
    absent: 6
  }];

  // Monthly data (includes both present and absent)
  const monthlyData = [{
    name: 'Jan',
    present: 40,
    absent: 15
  }, {
    name: 'Feb',
    present: 30,
    absent: 10
  }, {
    name: 'Mar',
    present: 45,
    absent: 8
  }, {
    name: 'Apr',
    present: 55,
    absent: 12
  }, {
    name: 'May',
    present: 60,
    absent: 7
  }, {
    name: 'Jun',
    present: 45,
    absent: 15
  }, {
    name: 'Jul',
    present: 70,
    absent: 8
  }, {
    name: 'Aug',
    present: 65,
    absent: 10
  }, {
    name: 'Sep',
    present: 55,
    absent: 9
  }, {
    name: 'Oct',
    present: 80,
    absent: 5
  }, {
    name: 'Nov',
    present: 75,
    absent: 7
  }, {
    name: 'Dec',
    present: 90,
    absent: 3
  }];
  useEffect(() => {
    // Use the appropriate dataset based on the filter
    const baseData = chartFilter === "week" ? weeklyData : monthlyData;

    // Apply date range filter if both dates are selected
    if (dateRange.from && dateRange.to) {
      // In a real app, this would filter based on actual dates
      // For now, just use a subset of the data to simulate filtering
      const startIndex = Math.floor(Math.random() * 3); // Random start for demo
      const endIndex = baseData.length - Math.floor(Math.random() * 3); // Random end for demo
      setFilteredData(baseData.slice(startIndex, endIndex));
    } else {
      setFilteredData(baseData);
    }
  }, [chartFilter, dateRange]);
  const resetDateRange = () => {
    setDateRange({
      from: undefined,
      to: undefined
    });
  };
  return <div className={`bg-white p-6 rounded-lg ${className}`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center">
          Student Analysis
          
        </h2>
        <div className="flex items-center space-x-2">
          <Select value={chartFilter} onValueChange={setChartFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Filter by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {dateRange.from && dateRange.to ? <span>
                    {format(dateRange.from, "MMM d")} - {format(dateRange.to, "MMM d")}
                  </span> : <span>Date Range</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="p-3">
                <CalendarComponent mode="range" selected={dateRange} onSelect={setDateRange as any} initialFocus className="p-3 pointer-events-auto" />
                <div className="flex justify-end mt-3">
                  <Button size="sm" variant="outline" onClick={resetDateRange}>Reset</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0
        }}>
            <defs>
              <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6B21FF" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#6B21FF" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
            fontSize: 12,
            fill: '#6b7280'
          }} />
            <YAxis hide={true} />
            <Tooltip content={({
            active,
            payload
          }) => {
            if (active && payload && payload.length) {
              return <div className="bg-white p-3 border border-gray-200 shadow-sm rounded-md">
                      <p className="text-sm font-medium">{payload[0].payload.name}</p>
                      <div className="mt-1">
                        <p className="text-xs flex items-center">
                          <span className="w-3 h-3 inline-block bg-purple-500 rounded-full mr-1"></span>
                          Present: {payload[0].value}
                        </p>
                        <p className="text-xs flex items-center">
                          <span className="w-3 h-3 inline-block bg-red-400 rounded-full mr-1"></span>
                          Absent: {payload[1].value}
                        </p>
                      </div>
                    </div>;
            }
            return null;
          }} />
            <Area type="monotone" dataKey="present" stroke="#6B21FF" fillOpacity={1} fill="url(#colorPresent)" strokeWidth={2} dot={{
            r: 4,
            fill: "#6B21FF",
            strokeWidth: 2,
            stroke: "#fff"
          }} activeDot={{
            r: 6,
            fill: "#6B21FF",
            strokeWidth: 2,
            stroke: "#fff"
          }} />
            <Area type="monotone" dataKey="absent" stroke="#F43F5E" fillOpacity={1} fill="url(#colorAbsent)" strokeWidth={2} dot={{
            r: 4,
            fill: "#F43F5E",
            strokeWidth: 2,
            stroke: "#fff"
          }} activeDot={{
            r: 6,
            fill: "#F43F5E",
            strokeWidth: 2,
            stroke: "#fff"
          }} />
            <Legend verticalAlign="top" align="right" wrapperStyle={{
            position: 'absolute',
            top: 0,
            right: 0
          }} content={({
            payload
          }) => <div className="flex items-center gap-4 text-xs absolute top-0 right-0 bg-white p-2 rounded-md shadow-sm">
                  {payload?.map((entry, index) => <div key={`item-${index}`} className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full" style={{
                backgroundColor: entry.color
              }} />
                      <span>{entry.value === 'present' ? 'Present' : 'Absent'}</span>
                    </div>)}
                </div>} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>;
};
export default AttendanceGraph;