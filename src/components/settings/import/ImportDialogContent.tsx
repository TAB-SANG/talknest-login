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
import TabSelector from './TabSelector';
import { ImportContextType, ImportedItem } from './types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { TagDimensionsFile } from '@/types/tagDimensionsFile';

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
  const [activeTab, setActiveTab] = useState<'novels' | 'knowledgeBase'>('novels');
  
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
  const parseKnowledgeBaseEntries = () => {
    try {
      const lines = knowledgeBaseContent.split('\n');
      const entries = [];
      let currentEntry: any = {};

      for (const line of lines) {
        if (line.startsWith('## ')) {
          const axisParts = line.substring(3).split(':');
          if (axisParts.length >= 2) {
            currentEntry = {
              axis: axisParts[0].trim(),
              tag: axisParts.slice(1).join(':').trim(),
              explanation: '',
              examples: ''
            };
            entries.push(currentEntry);
          }
        } else if (line.startsWith('### 解释') && currentEntry) {
          currentEntry.inExplanation = true;
          currentEntry.inExamples = false;
        } else if (line.startsWith('### 示例') && currentEntry) {
          currentEntry.inExplanation = false;
          currentEntry.inExamples = true;
        } else if (currentEntry) {
          if (currentEntry.inExplanation) {
            currentEntry.explanation += line + '\n';
          } else if (currentEntry.inExamples) {
            currentEntry.examples += line + '\n';
          }
        }
      }

      return entries;
    } catch (error) {
      console.error('解析知识库内容失败:', error);
      return [];
    }
  };

  const knowledgeBaseEntries = parseKnowledgeBaseEntries();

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
      let importContent = '';

      if (dialogType === 'novel') {
        if (!selectedNovelId) {
          toast.error('请选择一部小说');
          return;
        }

        const selectedNovel = novels.find(n => n.id === selectedNovelId);
        if (!selectedNovel) {
          toast.error('选择的小说不存在');
          return;
        }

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
      } else if (dialogType === 'knowledgeBase') {
        // 处理知识库内容
        const selectedKnowledgeItems = selectedItems.filter(item => item.type === "knowledge");
        
        selectedKnowledgeItems.forEach(item => {
          const index = parseInt(item.id.replace('kb-', ''));
          const entry = knowledgeBaseEntries[index];
          
          if (entry) {
            importContent += `## ${entry.axis}: ${entry.tag}\n\n`;
            importContent += `### 解释\n${entry.explanation}\n`;
            importContent += `### 示例\n${entry.examples}\n\n`;
          }
        });
      } else if (dialogType === 'tagFiles') {
        // 处理标签维度文件内容
        const selectedTagFileItems = selectedItems.filter(item => item.type === "tagFile");
        
        selectedTagFileItems.forEach(item => {
          const fileId = item.id.replace('tf-', '');
          const file = tagDimensionsFiles.find(f => f.id === fileId);
          
          if (file) {
            importContent += `# 标签维度: ${file.name}\n\n${file.content}\n\n`;
          }
        });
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
  
  // 根据对话框类型渲染不同的内容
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

  // 获取对话框标题
  const getDialogTitle = () => {
    switch (dialogType) {
      case 'novel':
        return '从小说库导入';
      case 'knowledgeBase':
        return '从知识库导入';
      case 'tagFiles':
        return '从标签维度文件导入';
      default:
        return '导入内容';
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
