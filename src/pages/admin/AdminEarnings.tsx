
import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { EarningsTable } from "../../components/admin/earnings/EarningsTable";
import { EarningsStats } from "../../components/admin/earnings/EarningsStats";
import { EarningsSearch } from "../../components/admin/earnings/EarningsSearch";
import { fetchEarnings, fetchEarningsByQuery, getMockEarnings } from "../../services/earningsService";
import { EarningRecord } from "../../types/earnings";
import { toast } from "sonner";

const AdminEarnings: React.FC = () => {
  const [earnings, setEarnings] = useState<EarningRecord[]>([]);
  const [filteredEarnings, setFilteredEarnings] = useState<EarningRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [useMockData, setUseMockData] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const loadEarnings = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);
        console.info("Fetching earnings data...");
        
        let data: EarningRecord[];
        if (useMockData) {
          console.info("Using mock data instead of Supabase");
          data = getMockEarnings();
          toast.success(`Loaded ${data.length} mock earnings records`);
        } else {
          console.info("Attempting to fetch from Supabase");
          data = await fetchEarnings();
          
          if (!data || data.length === 0) {
            console.info("No earnings found in Supabase, switching to mock data");
            data = getMockEarnings();
            setUseMockData(true);
            toast.info("No earnings data found in database, showing sample data");
          } else {
            toast.success(`Loaded ${data.length} earnings records from database`);
          }
        }
        
        console.info(`Received earnings data: ${data.length} records`);
        setEarnings(data);
        setFilteredEarnings(data);
      } catch (error) {
        console.error("Error loading earnings:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        setFetchError(errorMessage);
        
        // Fallback to mock data on error
        console.info("Error occurred, falling back to mock data");
        const mockData = getMockEarnings();
        setEarnings(mockData);
        setFilteredEarnings(mockData);
        setUseMockData(true);
        toast.error(`Failed to load earnings data: ${errorMessage}. Showing sample data instead.`);
      } finally {
        setIsLoading(false);
      }
    };

    loadEarnings();
  }, [useMockData]);

  useEffect(() => {
    const filterEarnings = async () => {
      console.info("Search query:", searchQuery);
      
      if (!searchQuery.trim()) {
        setFilteredEarnings(earnings);
        return;
      }

      try {
        if (import.meta.env.DEV && useMockData) {
          const filtered = earnings.filter(earning => 
            (earning.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (earning.courses?.title || '').toLowerCase().includes(searchQuery.toLowerCase())
          );
          setFilteredEarnings(filtered);
        } else {
          const searchResults = await fetchEarningsByQuery(searchQuery);
          setFilteredEarnings(searchResults);
        }
      } catch (error) {
        console.error("Error filtering earnings:", error);
        toast.error("Failed to filter earnings");
        
        const filtered = earnings.filter(earning => 
          (earning.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (earning.courses?.title || '').toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredEarnings(filtered);
      }
    };

    filterEarnings();
  }, [searchQuery, earnings, useMockData]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const toggleDataSource = () => {
    setUseMockData(!useMockData);
    toast.info(useMockData ? "Switching to real data" : "Switching to mock data");
  };

  // Calculate earnings stats from real data
  const totalEarnings = filteredEarnings.reduce((sum, earning) => sum + earning.amount, 0);
  const completedEarnings = filteredEarnings
    .filter(earning => earning.payment_status === "completed")
    .reduce((sum, earning) => sum + earning.amount, 0);
  const pendingEarnings = filteredEarnings
    .filter(earning => earning.payment_status === "pending")
    .reduce((sum, earning) => sum + earning.amount, 0);

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Financial Management</h1>
          <div className="flex gap-2">
            {fetchError && (
              <div className="text-sm text-red-500 bg-red-50 px-3 py-1 rounded-md">
                Error: {fetchError}
              </div>
            )}
            <button 
              onClick={toggleDataSource}
              className="text-sm px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-md"
            >
              {useMockData ? "Try Real Data" : "Use Mock Data"}
            </button>
          </div>
        </div>
        
        <EarningsStats 
          totalEarnings={totalEarnings} 
          completedEarnings={completedEarnings}
          pendingEarnings={pendingEarnings}
        />
        
        <div className="mt-8">
          <EarningsSearch onSearch={handleSearch} />
          
          <div className="mt-4">
            <EarningsTable 
              earnings={filteredEarnings} 
              isLoading={isLoading}
            />

            {/* Sample data notice */}
            {useMockData && (
              <div className="mt-3 p-2 bg-yellow-50 text-yellow-700 text-sm rounded-md text-center">
                {filteredEarnings.length > 0 ? (
                  "Showing sample data. Real earning records will appear here when courses are purchased."
                ) : (
                  "No earnings data available. Sample data will show here when toggled."
                )}
              </div>
            )}
            
            {!useMockData && filteredEarnings.length === 0 && !isLoading && (
              <div className="mt-3 p-2 bg-blue-50 text-blue-700 text-sm rounded-md text-center">
                No earnings found. Add course purchases to see earnings data.
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminEarnings;
