
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface EarningsSearchProps {
  onSearch: (query: string) => void;
}

export const EarningsSearch = ({ onSearch }: EarningsSearchProps) => {
  return (
    <div className="flex gap-4 mb-4">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          type="search"
          placeholder="Search by student or course name..."
          onChange={(e) => onSearch(e.target.value)}
          className="pl-10 pr-4"
        />
      </div>
      <Button variant="outline" className="flex gap-2">
        <Filter className="w-4 h-4" />
        Filter
      </Button>
    </div>
  );
};
