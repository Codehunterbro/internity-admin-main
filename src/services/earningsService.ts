import { supabase } from "../integrations/supabase/client";
import { EarningRecord } from "../types/earnings";

// Helper function to calculate total earnings using Map approach for combo purchases
export const calculateUniqueTransactionTotal = (earnings: EarningRecord[], status?: string): number => {
  const filteredEarnings = status ? earnings.filter(e => e.payment_status === status) : earnings;
  
  const earningsMap = new Map();
  
  filteredEarnings.forEach(earning => {
    // Use transaction_id as primary key, fallback to user_id + timestamp for unique identification
    const key = earning.transaction_id || `${earning.user_id}-${earning.purchased_at}`;
    
    if (!earningsMap.has(key)) {
      earningsMap.set(key, earning.amount || 0);
    }
  });
  
  return [...earningsMap.values()].reduce((sum, amt) => sum + amt, 0);
};

export const fetchEarnings = async (): Promise<EarningRecord[]> => {
  try {
    console.info("Fetching earnings from Supabase...");
    
    // Debug the supabase connection
    const { data: healthCheck, error: healthError } = await supabase.from("earnings").select("count");
    if (healthError) {
      console.error("Error connecting to Supabase:", healthError);
      throw new Error(`Database connection error: ${healthError.message}`);
    } else {
      console.info("Supabase connection successful, earnings table exists");
    }
    
    // Fetch earnings data with join to courses
    const { data, error } = await supabase
      .from("earnings")
      .select(`
        *,
        courses (
          title,
          tags
        )
      `)
      .order('purchased_at', { ascending: false });
    
    if (error) {
      console.error("Error fetching earnings:", error);
      throw error;
    }
    
    if (!data || data.length === 0) {
      console.warn("No earnings data found in Supabase");
      return [];
    }

    // Fetch all relevant profiles in a separate query
    let profiles = {};
    if (data.length > 0) {
      const userIds = [...new Set(data.map(item => item.user_id))];
      
      if (userIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", userIds);
        
        if (!profilesError && profilesData) {
          // Create a lookup object for profiles
          profiles = profilesData.reduce((acc, profile) => {
            acc[profile.id] = profile;
            return acc;
          }, {});
        } else if (profilesError) {
          console.warn("Error fetching profiles:", profilesError);
        }
      }
    }
    
    // Transform the data to match our EarningRecord type
    const formattedData: EarningRecord[] = data.map(item => {
      // Default username
      let userName = 'Unknown User';
      let userProfileData = null;
      
      // Safely get user data from the profiles lookup object
      if (item.user_id && profiles[item.user_id]) {
        userProfileData = profiles[item.user_id];
        if (userProfileData && userProfileData.full_name) {
          userName = userProfileData.full_name;
        }
      }
      
      return {
        ...item,
        currency: '₹', // Always use INR currency symbol
        user_name: userName,
        profiles: userProfileData ? { full_name: userProfileData.full_name } : null
      };
    });
    
    console.info(`Successfully fetched ${formattedData.length} earnings records`);
    return formattedData;
  } catch (error) {
    console.error("Failed to fetch earnings:", error);
    throw error;
  }
};

export const fetchEarningsByQuery = async (query: string): Promise<EarningRecord[]> => {
  try {
    console.info(`Searching earnings with query: "${query}"`);
    
    // Search earnings with query
    const { data, error } = await supabase
      .from("earnings")
      .select(`
        *,
        courses (
          title,
          tags
        )
      `)
      .order("purchased_at", { ascending: false });
    
    if (error) {
      console.error("Error searching earnings:", error);
      throw error;
    }

    if (!data || data.length === 0) {
      return [];
    }

    // Filter results locally based on the query
    const filteredData = data.filter(item => {
      const courseTitleMatch = item.courses?.title?.toLowerCase().includes(query.toLowerCase());
      return courseTitleMatch;
    });

    // Fetch profiles for the filtered data
    let profiles = {};
    if (filteredData.length > 0) {
      const userIds = [...new Set(filteredData.map(item => item.user_id))];
      
      if (userIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", userIds);
        
        if (!profilesError && profilesData) {
          // Create a lookup object for profiles
          profiles = profilesData.reduce((acc, profile) => {
            acc[profile.id] = profile;
            return acc;
          }, {});

          // Also filter by profile name
          if (query) {
            const profileMatches = profilesData.filter(profile => 
              profile.full_name?.toLowerCase().includes(query.toLowerCase())
            ).map(profile => profile.id);
            
            // Add items where user name matches but wasn't already included
            data.forEach(item => {
              if (profileMatches.includes(item.user_id) && 
                  !filteredData.some(filtered => filtered.id === item.id)) {
                filteredData.push(item);
              }
            });
          }
        } else if (profilesError) {
          console.warn("Error fetching profiles:", profilesError);
        }
      }
    }
    
    // Transform the data to match our EarningRecord type
    const formattedData: EarningRecord[] = filteredData.map(item => {
      // Default username
      let userName = 'Unknown User';
      let userProfileData = null;
      
      // Safely get user data from the profiles lookup object
      if (item.user_id && profiles[item.user_id]) {
        userProfileData = profiles[item.user_id];
        if (userProfileData && userProfileData.full_name) {
          userName = userProfileData.full_name;
        }
      }
      
      return {
        ...item,
        currency: '₹', // Always use INR currency symbol
        user_name: userName,
        profiles: userProfileData ? { full_name: userProfileData.full_name } : null
      };
    });
    
    console.info(`Found ${formattedData.length} earnings matching query`);
    return formattedData;
  } catch (error) {
    console.error("Failed to search earnings:", error);
    throw error;
  }
};

// Mock data for development if needed
export const getMockEarnings = (): EarningRecord[] => {
  console.info("Using mock earnings data for development");
  return [
    {
      id: "1",
      user_id: "user1",
      course_id: "course1",
      amount: 1200,
      purchased_at: new Date().toISOString(),
      payment_status: "completed",
      payment_method: "card",
      receipt_url: "https://example.com/receipt1",
      transaction_id: "tr_123456",
      currency: "₹",
      metadata: null,
      refund_date: null,
      refund_status: null,
      user_name: "John Doe",
      courses: {
        title: "JavaScript Fundamentals",
        tags: ["javascript", "web development"]
      }
    },
    {
      id: "2",
      user_id: "user2",
      course_id: "course2",
      amount: 3500,
      purchased_at: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      payment_status: "pending",
      payment_method: "bank",
      receipt_url: "https://example.com/receipt2",
      transaction_id: "tr_234567",
      currency: "₹",
      metadata: null,
      refund_date: null,
      refund_status: null,
      user_name: "Jane Smith",
      courses: {
        title: "React Workshop",
        tags: ["react", "frontend"]
      }
    },
    {
      id: "3",
      user_id: "user3",
      course_id: "course3",
      amount: 2800,
      purchased_at: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
      payment_status: "completed",
      payment_method: "upi",
      receipt_url: "https://example.com/receipt3",
      transaction_id: "tr_345678",
      currency: "₹",
      metadata: null,
      refund_date: null,
      refund_status: null,
      user_name: "David Johnson",
      courses: {
        title: "Python Bootcamp",
        tags: ["python", "backend"]
      }
    }
  ];
};
