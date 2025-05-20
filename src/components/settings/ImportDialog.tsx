
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Novel } from '@/contexts/AiContext';
import { useNovel } from '@/contexts/NovelContext';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportForContext: (content: string, type: 'tagsContext' | 'writingContext' | 'summaryContext') => void;
  targetContext: 'tagsContext' | 'writingContext' | 'summaryContext';
}

const ImportDialog = ({
  open,
  onOpenChange,
  onImportForContext,
  targetContext
}: ImportDialogProps) => {
  const { novels } = useNovel();
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<{id: string, type: string}[]>([]);
  const [knowledgeBaseEntries, setKnowledgeBaseEntries] = useState<any[]>([]);
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);
  const [activeTab, setActiveTab] = useState<'novels' | 'knowledgeBase'>(
    targetContext === 'tagsContext' ? 'knowledgeBase' : 'novels'
  );

  // 加载知识库内容
  useEffect(() => {
    if (open && targetContext === 'tagsContext') {
      loadKnowledgeBase();
    }
  }, [open, targetContext]);
  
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

  const handleItemSelection = (id: string, type: string) => {
    const itemIndex = selectedItems.findIndex(item => item.id === id && item.type === type);
    
    if (itemIndex >= 0) {
      // 移除已选择的项目
      setSelectedItems(prev => prev.filter((_, index) => index !== itemIndex));
    } else {
      // 添加新的选择项目
      setSelectedItems(prev => [...prev, { id, type }]);
    }
  };

  const handleImport = () => {
    if (!selectedItems.length) {
      toast.error('请选择要导入的内容');
      return;
    }

    try {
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
      } else if (activeTab === 'knowledgeBase') {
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
      }
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  const selectedNovel = novels.find(n => n.id === selectedNovelId);
  
  // 根据上下文类型切换默认标签页
  useEffect(() => {
    if (targetContext === 'tagsContext') {
      setActiveTab('knowledgeBase');
    } else {
      setActiveTab('novels');
    }
  }, [targetContext]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>导入内容到{
            targetContext === 'tagsContext' ? '标签维度上下文' : 
            targetContext === 'writingContext' ? '写作上下文' : '摘要上下文'
          }</DialogTitle>
          <DialogDescription>
            选择要导入的内容来源和具体内容项目
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* 切换标签 */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={activeTab === 'novels' ? 'default' : 'outline'}
              onClick={() => setActiveTab('novels')}
            >
              小说库
            </Button>
            {targetContext === 'tagsContext' && (
              <Button
                variant={activeTab === 'knowledgeBase' ? 'default' : 'outline'}
                onClick={() => setActiveTab('knowledgeBase')}
              >
                标签维度知识库
              </Button>
            )}
          </div>
          
          {/* 小说库内容 */}
          {activeTab === 'novels' && (
            <>
              <div className="grid grid-cols-4 items-center gap-4">
                <label htmlFor="novel" className="text-right">
                  选择小说
                </label>
                <select
                  id="novel"
                  className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={selectedNovelId || ''}
                  onChange={(e) => handleNovelSelect(e.target.value)}
                >
                  <option value="">-- 请选择小说 --</option>
                  {novels.map(novel => (
                    <option key={novel.id} value={novel.id}>{novel.title}</option>
                  ))}
                </select>
              </div>
              
              {selectedNovelId && (
                <div className="space-y-4">
                  <div className="font-medium">选择章节和摘要</div>
                  <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
                    <div className="flex items-center space-x-2 py-2 border-b">
                      <Checkbox 
                        id="summary" 
                        checked={isItemSelected("summary", "summary")}
                        onCheckedChange={() => handleItemSelection("summary", "summary")}
                      />
                      <label 
                        htmlFor="summary" 
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                      >
                        摘要
                      </label>
                    </div>
                    
                    {selectedNovel?.chapters.map((chapter, index) => (
                      <div key={chapter.id} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
                        <Checkbox 
                          id={chapter.id} 
                          checked={isItemSelected(chapter.id, "chapter")}
                          onCheckedChange={() => handleItemSelection(chapter.id, "chapter")}
                        />
                        <label 
                          htmlFor={chapter.id} 
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                        >
                          第{index + 1}章: {chapter.title || `无标题章节 ${index + 1}`}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
          
          {/* 知识库内容 */}
          {activeTab === 'knowledgeBase' && targetContext === 'tagsContext' && (
            <div className="space-y-4">
              <div className="font-medium">选择标签维度知识</div>
              
              {isLoadingKnowledgeBase ? (
                <div className="flex justify-center items-center p-4">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                  <span className="ml-2">加载中...</span>
                </div>
              ) : knowledgeBaseEntries.length === 0 ? (
                <div className="text-center p-4 text-muted-foreground">
                  标签维度知识库为空
                </div>
              ) : (
                <div className="grid gap-2 max-h-[300px] overflow-y-auto p-2 border rounded-md">
                  {knowledgeBaseEntries.map((entry, index) => (
                    <div key={`kb-${index}`} className="flex items-center space-x-2 py-2 border-b last:border-b-0">
                      <Checkbox 
                        id={`kb-${index}`} 
                        checked={isItemSelected(`kb-${index}`, "knowledge")}
                        onCheckedChange={() => handleItemSelection(`kb-${index}`, "knowledge")}
                      />
                      <label 
                        htmlFor={`kb-${index}`} 
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                      >
                        {entry.axis} - {entry.tag}
                      </label>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="text-sm text-muted-foreground">
                已选择 {selectedItems.length} 个标签维度
              </div>
            </div>
          )}
          
          {activeTab === 'novels' && (
            <div className="text-sm text-muted-foreground">
              已选择 {selectedItems.length} 个内容项
            </div>
          )}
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
      </DialogContent>
    </Dialog>
  );
};

export default ImportDialog;
