
import React from 'react';
import { Input } from '@/components/ui/input';
import { Search, Trash2 } from 'lucide-react';
import { CreateNovelDialog } from './CreateNovelDialog';
import { Button } from '@/components/ui/button';
import { useNovelState } from '@/hooks/useNovelState';
import { toast } from 'sonner';

interface NovelSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export function NovelSearch({ searchQuery, setSearchQuery }: NovelSearchProps) {
  // 从useNovelState获取clearLocalStorage方法
  const { clearLocalStorage } = useNovelState();

  const handleClearStorage = () => {
    if (window.confirm('确定要清除所有本地小说数据吗？此操作不可撤销，建议先同步到云端。')) {
      clearLocalStorage();
      toast.success('已清除本地数据，刷新页面后生效');
      // 刷新页面以确保UI更新
      setTimeout(() => window.location.reload(), 1500);
    }
  };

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
      <Button
        variant="outline"
        size="icon"
        onClick={handleClearStorage}
        title="清除本地数据"
        className="text-red-500 hover:bg-red-50"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
