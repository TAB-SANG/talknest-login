
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

interface NovelSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateClick: () => void;
}

const NovelSearch = ({
  searchQuery,
  onSearchChange,
  onCreateClick
}: NovelSearchProps) => {
  return (
    <div className="flex items-center mb-6 gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜索小说..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 input-3d"
        />
      </div>
      <Button 
        variant="default"
        className="button-3d"
        onClick={onCreateClick}
      >
        创建新小说
      </Button>
    </div>
  );
};

export default NovelSearch;
