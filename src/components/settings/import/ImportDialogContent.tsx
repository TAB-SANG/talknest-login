
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Novel } from '@/contexts/NovelContext';
import { toast } from 'sonner';
import { useSettings } from '@/contexts/SettingsContext';
import NovelSelector from './NovelSelector';
import NovelContentList from './NovelContentList';
import KnowledgeBaseList from './KnowledgeBaseList';
import TabSelector from './TabSelector';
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
  const { knowledgeBaseContent, isLoadingKnowledgeBase } = useSettings();
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);
  const [activeTab, setActiveTab] = useState<'novels' | 'knowledgeBase'>(targetContext === 'tagsContext' ? 'novels' : 'novels');
  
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

      if (activeTab === 'novels') {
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
      } else if (activeTab === 'knowledgeBase') {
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

  return (
    <div className="grid gap-4 py-4">
      {/* 标签选择器（仅在目标是标签维度上下文时显示） */}
      {targetContext === 'tagsContext' && (
        <TabSelector
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          targetContext={targetContext}
        />
      )}
      
      {/* 基于选择的标签显示不同的内容 */}
      {activeTab === 'novels' ? (
        <>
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
        </>
      ) : (
        /* 知识库列表 */
        <KnowledgeBaseList
          knowledgeBaseEntries={knowledgeBaseEntries}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isLoadingKnowledgeBase={isLoadingKnowledgeBase}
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
          disabled={
            (activeTab === 'novels' && (!selectedNovelId || selectedItems.length === 0)) ||
            (activeTab === 'knowledgeBase' && selectedItems.length === 0)
          }
        >
          导入选中内容
        </Button>
      </DialogFooter>
    </div>
  );
};

export default ImportDialogContent;
