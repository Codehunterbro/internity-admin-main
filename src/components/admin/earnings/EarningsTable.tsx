
import { FileText, Download } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { EarningRecord } from '@/types/earnings';
import { toast } from 'sonner';

interface EarningsTableProps {
  earnings: EarningRecord[];
  isLoading: boolean;
}

export const EarningsTable = ({ earnings = [], isLoading }: EarningsTableProps) => {
  const openReceipt = (url: string | null) => {
    if (url) {
      window.open(url, '_blank');
    } else {
      toast.error("Receipt is not available for this transaction");
    }
  };

  const downloadReceipt = async (url: string | null, transactionId: string | null) => {
    if (!url) {
      toast.error("No receipt available for download");
      return;
    }
    
    try {
      // Fetch the receipt
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download receipt: ${response.statusText}`);
      }
      
      // Create a blob from the response
      const blob = await response.blob();
      
      // Create a temporary URL for the blob
      const downloadUrl = window.URL.createObjectURL(blob);
      
      // Create a temporary link element to trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `receipt-${transactionId || 'unknown'}.pdf`;
      
      // Append the link to body, click it, and remove it
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the temporary URL
      window.URL.revokeObjectURL(downloadUrl);
      
      toast.success("Receipt download started");
    } catch (error) {
      console.error("Error downloading receipt:", error);
      toast.error("Failed to download the receipt");
    }
  };

  // Debug the props received
  console.log('EarningsTable props:', { earnings, isLoading, length: earnings?.length });

  // Check if we have data to display
  const hasEarnings = Array.isArray(earnings) && earnings.length > 0;

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Course Purchased</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Paid Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Transaction ID</TableHead>
            <TableHead className="text-right">Receipt</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-4">
                Loading earnings data...
              </TableCell>
            </TableRow>
          ) : !hasEarnings ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-4">
                No earnings found. Add course purchases to see data here.
              </TableCell>
            </TableRow>
          ) : (
            earnings.map((earning) => (
              <TableRow key={earning.id}>
                <TableCell>{earning.user_name || 'Unknown User'}</TableCell>
                <TableCell>{earning.courses?.title || 'Unknown Course'}</TableCell>
                <TableCell>
                  {earning.purchased_at ? new Date(earning.purchased_at).toLocaleDateString('en-IN') : 'N/A'}
                </TableCell>
                <TableCell className="text-green-600">
                  {earning.currency || '₹'} {earning.amount?.toLocaleString('en-IN') || 0}
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    earning.payment_status === 'completed' ? 'bg-green-100 text-green-800' :
                    earning.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {earning.payment_status || 'Unknown'}
                  </span>
                </TableCell>
                <TableCell>
                  {earning.transaction_id ? `#${earning.transaction_id}` : 'N/A'}
                </TableCell>
                <TableCell className="text-right">
                  {earning.receipt_url && (
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => openReceipt(earning.receipt_url)}
                        title="View Receipt"
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => downloadReceipt(earning.receipt_url, earning.transaction_id)}
                        title="Download Receipt"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
