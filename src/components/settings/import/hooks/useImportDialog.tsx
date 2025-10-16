
import { useState } from 'react';
import { ImportContextType } from '../types';
import { Novel } from '@/contexts/NovelContext';
import { toast } from 'sonner';

export const useImportDialog = (
  onImportForContext: (content: string, type: ImportContextType) => void,
  onOpenChange: (open: boolean) => void,
  targetContext: ImportContextType
) => {
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  
  const handleNovelSelect = (id: string) => {
    setSelectedNovelId(id);
  };
  
  const handleImport = (importContent: string) => {
    try {
      onImportForContext(importContent, targetContext);
      toast.success('内容导入成功');
      onOpenChange(false);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  return {
    selectedNovelId,
    handleNovelSelect,
    handleImport
  };
};
