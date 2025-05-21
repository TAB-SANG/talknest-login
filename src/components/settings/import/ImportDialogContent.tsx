
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Novel } from '@/contexts/NovelContext';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import NovelSelector from './NovelSelector';
import NovelContentList from './NovelContentList';
import KnowledgeBaseList from './KnowledgeBaseList';
import TagDimensionsFileList from './TagDimensionsFileList';
import { ImportContextType, ImportedItem } from './types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';
import { parseKnowledgeBaseEntries, formatImportContent, getDialogTitle } from './utils/importHelpers';

interface ImportDialogContentProps {
  targetContext: ImportContextType;
  dialogType: 'novel' | 'knowledgeBase' | 'tagFiles';
  novels: Novel[];
  onOpenChange: (open: boolean) => void;
  onImportForContext: (content: string, type: ImportContextType) => void;
}

const ImportDialogContent = ({
  targetContext,
  dialogType,
  novels,
  onOpenChange,
  onImportForContext
}: ImportDialogContentProps) => {
  const { knowledgeBaseContent, isLoadingKnowledgeBase } = useSettings();
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);
  const [tagDimensionsFiles, setTagDimensionsFiles] = useState<TagDimensionsFile[]>([]);
  const [isLoadingTagFiles, setIsLoadingTagFiles] = useState(true);
  
  // 加载标签维度文件
  useEffect(() => {
    if (dialogType === 'tagFiles') {
      setIsLoadingTagFiles(true);
      const files = TagDimensionsFileService.getSortedFiles();
      setTagDimensionsFiles(files);
      setIsLoadingTagFiles(false);
    }
  }, [dialogType]);
  
  // 解析知识库内容为条目数组
  const knowledgeBaseEntries = parseKnowledgeBaseEntries(knowledgeBaseContent);

  // 清除选择状态
  useEffect(() => {
    return () => {
      setSelectedNovelId(null);
      setSelectedItems([]);
    };
  }, []);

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

    try {
      const importContent = formatImportContent(
        dialogType,
        selectedItems,
        selectedNovelId,
        novels,
        knowledgeBaseEntries,
        tagDimensionsFiles
      );

      if (!importContent) {
        toast.error('无法格式化导入内容');
        return;
      }

      onImportForContext(importContent, targetContext);
      toast.success('内容导入成功');
      onOpenChange(false);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  const selectedNovel = novels.find(n => n.id === selectedNovelId);
  
  // 渲染对话框内容
  const renderDialogContent = () => {
    switch (dialogType) {
      case 'novel':
        return (
          <>
            <NovelSelector 
              novels={novels}
              selectedNovelId={selectedNovelId}
              onNovelSelect={handleNovelSelect}
            />
            
            {selectedNovelId && (
              <NovelContentList
                selectedNovel={selectedNovel}
                selectedItems={selectedItems}
                onItemSelection={handleItemSelection}
              />
            )}
          </>
        );
      
      case 'knowledgeBase':
        return (
          <KnowledgeBaseList
            knowledgeBaseEntries={knowledgeBaseEntries}
            selectedItems={selectedItems}
            onItemSelection={handleItemSelection}
            isLoadingKnowledgeBase={isLoadingKnowledgeBase}
          />
        );
      
      case 'tagFiles':
        return (
          <TagDimensionsFileList
            tagDimensionsFiles={tagDimensionsFiles}
            selectedItems={selectedItems}
            onItemSelection={handleItemSelection}
            isLoading={isLoadingTagFiles}
          />
        );
      
      default:
        return <div>未支持的对话框类型</div>;
    }
  };

  return (
    <div className="grid gap-4 py-4">
      {/* 渲染对话框内容 */}
      {renderDialogContent()}
      
      <div className="text-sm text-muted-foreground">
        已选择 {selectedItems.length} 个内容项
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button 
          onClick={handleImport}
          disabled={
            (dialogType === 'novel' && (!selectedNovelId || selectedItems.length === 0)) ||
            ((dialogType === 'knowledgeBase' || dialogType === 'tagFiles') && selectedItems.length === 0)
          }
        >
          导入选中内容
        </Button>
      </DialogFooter>
    </div>
  );
};

export default ImportDialogContent;
