
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Novel } from '@/contexts/NovelContext';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";
import TabSelector from './TabSelector';
import NovelSelector from './NovelSelector';
import NovelContentList from './NovelContentList';
import KnowledgeBaseList from './KnowledgeBaseList';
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
  const [activeTab, setActiveTab] = useState<'novels' | 'knowledgeBase'>(
    targetContext === 'tagsContext' ? 'knowledgeBase' : 'novels'
  );
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);
  const [knowledgeBaseEntries, setKnowledgeBaseEntries] = useState<any[]>([]);
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);

  // 根据上下文类型切换默认标签页
  useEffect(() => {
    if (targetContext === 'tagsContext') {
      setActiveTab('knowledgeBase');
    } else {
      setActiveTab('novels');
    }
  }, [targetContext]);

  // 加载知识库内容
  useEffect(() => {
    if (targetContext === 'tagsContext') {
      loadKnowledgeBase();
    }
  }, [targetContext]);
  
  const loadKnowledgeBase = async () => {
    if (targetContext !== 'tagsContext') return;
    
    setIsLoadingKnowledgeBase(true);
    try {
      const { data, error } = await supabase
        .from('knowledge_base')
        .select('axis, tag, explanation, examples')
        .order('axis', { ascending: true });
      
      if (error) throw error;
      setKnowledgeBaseEntries(data || []);
    } catch (error) {
      console.error('加载知识库失败:', error);
      toast.error('加载知识库失败');
    } finally {
      setIsLoadingKnowledgeBase(false);
    }
  };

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
      if (activeTab === 'novels') {
        handleImportFromNovel();
      } else if (activeTab === 'knowledgeBase') {
        handleImportFromKnowledgeBase();
      }
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  const handleImportFromNovel = () => {
    if (!selectedNovelId) {
      toast.error('请选择一部小说');
      return;
    }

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
  };

  const handleImportFromKnowledgeBase = () => {
    // 处理知识库内容导入
    if (!knowledgeBaseEntries.length) {
      toast.error('知识库为空');
      return;
    }
    
    // 从知识库中选择的标签
    const selectedEntries = knowledgeBaseEntries.filter((entry, index) => 
      selectedItems.some(item => item.id === `kb-${index}`)
    );
    
    if (!selectedEntries.length) {
      toast.error('请选择要导入的知识库内容');
      return;
    }
    
    // 格式化为文本
    let importContent = '# 标签维度知识库\n\n';
    
    // 按轴分组
    const axisList = [...new Set(selectedEntries.map(entry => entry.axis))];
    axisList.forEach(axis => {
      importContent += `## ${axis}\n\n`;
      const entriesInAxis = selectedEntries.filter(entry => entry.axis === axis);
      
      entriesInAxis.forEach(entry => {
        importContent += `### ${entry.tag}\n`;
        if (entry.explanation) {
          importContent += `${entry.explanation}\n\n`;
        }
        if (entry.examples) {
          importContent += `例子：${entry.examples}\n\n`;
        }
      });
    });
    
    onImportForContext(importContent, targetContext);
    toast.success('知识库内容导入成功');
    onOpenChange(false);
  };

  const selectedNovel = novels.find(n => n.id === selectedNovelId);

  return (
    <div className="grid gap-4 py-4">
      {/* 切换标签 */}
      <TabSelector 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        targetContext={targetContext}
      />
      
      {/* 小说库内容 */}
      {activeTab === 'novels' && (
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
      )}
      
      {/* 知识库内容 */}
      {activeTab === 'knowledgeBase' && targetContext === 'tagsContext' && (
        <KnowledgeBaseList
          knowledgeBaseEntries={knowledgeBaseEntries}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isLoadingKnowledgeBase={isLoadingKnowledgeBase}
        />
      )}
      
      <div className="text-sm text-muted-foreground">
        已选择 {selectedItems.length} 个{activeTab === 'novels' ? '内容项' : '标签维度'}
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
