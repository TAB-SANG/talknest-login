
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Novel } from '@/contexts/NovelContext';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";
import NovelSelector from './NovelSelector';
import NovelContentList from './NovelContentList';
import { ImportContextType, ImportedItem } from './types';

interface ImportDialogContentProps {
  targetContext: ImportContextType;
  novels: Novel[];
  onOpenChange: (open: boolean) => void;
  onImportForContext: (content: string, type: ImportContextType) => void;
}

const ImportDialogContent = ({
  targetContext,
  novels,
  onOpenChange,
  onImportForContext
}: ImportDialogContentProps) => {
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);

  // 清除选择状态
  useEffect(() => {
    return () => {
      setSelectedNovelId(null);
      setSelectedItems([]);
    };
  }, [open]);

  const handleNovelSelect = (id: string) => {
    setSelectedNovelId(id);
    setSelectedItems([]);
  };

  const handleItemSelection = (id: string, type: string, label: string) => {
    const itemIndex = selectedItems.findIndex(item => item.id === id && item.type === type);
    
    if (itemIndex >= 0) {
      // 移除已选择的项目
      setSelectedItems(prev => prev.filter((_, index) => index !== itemIndex));
    } else {
      // 添加新的选择项目
      setSelectedItems(prev => [...prev, { id, type, label }]);
    }
  };

  const handleImport = () => {
    if (!selectedItems.length) {
      toast.error('请选择要导入的内容');
      return;
    }

    if (!selectedNovelId) {
      toast.error('请选择一部小说');
      return;
    }

    try {
      const selectedNovel = novels.find(n => n.id === selectedNovelId);
      if (!selectedNovel) {
        toast.error('选择的小说不存在');
        return;
      }

      let importContent = '';

      // 处理摘要
      if (selectedItems.some(item => item.id === "summary" && item.type === "summary")) {
        importContent += `# ${selectedNovel.title} 摘要\n\n${selectedNovel.summary || '暂无摘要'}\n\n`;
      }

      // 处理章节
      const selectedChapters = selectedItems
        .filter(item => item.type === "chapter")
        .map(item => selectedNovel.chapters.find(chapter => chapter.id === item.id))
        .filter(Boolean);

      selectedChapters.forEach((chapter, index) => {
        if (chapter) {
          importContent += `## 第${index + 1}章: ${chapter.title}\n\n${chapter.content || '无内容'}\n\n`;
        }
      });

      onImportForContext(importContent, targetContext);
      toast.success('内容导入成功');
      onOpenChange(false);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  const selectedNovel = novels.find(n => n.id === selectedNovelId);

  return (
    <div className="grid gap-4 py-4">
      {/* 小说选择器 */}
      <NovelSelector 
        novels={novels}
        selectedNovelId={selectedNovelId}
        onNovelSelect={handleNovelSelect}
      />
      
      {/* 小说内容列表 */}
      {selectedNovelId && (
        <NovelContentList
          selectedNovel={selectedNovel}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      <div className="text-sm text-muted-foreground">
        已选择 {selectedItems.length} 个内容项
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button 
          onClick={handleImport}
          disabled={!selectedNovelId || selectedItems.length === 0}
        >
          导入选中内容
        </Button>
      </DialogFooter>
    </div>
  );
};

export default ImportDialogContent;
