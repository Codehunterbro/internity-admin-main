import { useMemo } from 'react';
interface EarningsStatsProps {
  totalEarnings: number;
  completedEarnings: number;
  pendingEarnings: number;
}
export const EarningsStats = ({
  totalEarnings,
  completedEarnings,
  pendingEarnings
}: EarningsStatsProps) => {
  const growthPercentage = "+34.54%";
  return <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center">
          <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="h-6 w-6 text-brand-purple" viewBox="0 0 24 24" fill="none">
              <path d="M12 6v12M7 11h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <rect x="2" y="4" width="20" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
          <div>
            <div className="text-sm text-gray-500">Total Earnings</div>
            <div className="text-2xl font-bold">₹ {totalEarnings.toLocaleString()}/-</div>
            
          </div>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center">
          <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="h-6 w-6 text-green-600" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="text-sm text-gray-500">Completed Payments</div>
            <div className="text-2xl font-bold">₹ {completedEarnings.toLocaleString()}/-</div>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center">
          <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
            <svg className="h-6 w-6 text-yellow-600" viewBox="0 0 24 24" fill="none">
              <path d="M12 8v4m0 4h.01M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="text-sm text-gray-500">Pending Payments</div>
            <div className="text-2xl font-bold">₹ {pendingEarnings.toLocaleString()}/-</div>
          </div>
        </div>
      </div>
    </div>;
};