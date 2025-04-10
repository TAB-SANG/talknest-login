
import React from 'react';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { CreateNovelDialog } from './CreateNovelDialog';

interface NovelSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function NovelSearch({ searchQuery, setSearchQuery }: NovelSearchProps) {
  return (
    <div className="flex items-center mb-6 gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜索小说..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>
      <div data-create-novel>
        <CreateNovelDialog />
      </div>
    </div>
  );
}
