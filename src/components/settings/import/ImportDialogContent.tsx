
import React, { useState, useCallback, useEffect } from 'react';
import {
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useKnowledgeBase } from '@/hooks/settings/useKnowledgeBase';
import { useAuth } from '@/hooks/useAuth';
import { useNovel } from '@/contexts/NovelContext';
import { ImportedItem, ImportContextType } from './types';
import { OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { parseKnowledgeBaseContent } from '@/utils/knowledgeBaseUtils';
import {
  formatNovelImport,
  formatKnowledgeBaseImport,
  formatTagFileImport,
  formatOutlineFileImport,
  formatOutlineRulesImport
} from '@/utils/importFormatter';
import ImportSourceSelector from './ImportSourceSelector';
import NovelSelector from './NovelSelector';
import KnowledgeBaseEntrySelector from './KnowledgeBaseEntrySelector';
import TagFilesSelector from './TagFilesSelector';
import OutlineRulesList from './OutlineRulesList';
import OutlineFilesSelector from './OutlineFilesSelector';

interface ImportDialogContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (content: string, type: ImportContextType) => void;
  targetContext: ImportContextType;
}

const ImportDialogContent: React.FC<ImportDialogContentProps> = ({
  open,
  onOpenChange,
  onImport,
  targetContext
}) => {
  const { user } = useAuth();
  const { novels } = useNovel();
  const [sourceType, setSourceType] = useState<string>('novel');
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);

  // Knowledge Base state and operations
  const { isLoadingKnowledgeBase, knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});

  // 大纲规则状态
  const [outlineRules, setOutlineRules] = useState<OutlineRule[]>([]);
  const [isLoadingOutlineRules, setIsLoadingOutlineRules] = useState(false);

  // 重置状态
  useEffect(() => {
    if (open) {
      setSelectedItems([]);
      // 根据目标上下文设置默认源类型
      switch (targetContext) {
        case 'tagsContext':
          setSourceType('knowledge-entries'); // 标签维度AI默认选择知识库条目
          break;
        case 'writingContext':
          setSourceType('tagFiles'); // 写作AI默认选择标签维度文件
          break;
        case 'summaryContext':
          setSourceType('novel');
          break;
        case 'outlineContext':
          setSourceType('outlineRules');
          break;
        default:
          setSourceType('novel');
      }
    }
  }, [open, targetContext]);

  // 加载知识库内容
  useEffect(() => {
    if (open && (sourceType === 'knowledge-entries' || targetContext === 'tagsContext')) {
      loadKnowledgeBase();
    }
  }, [open, sourceType, targetContext, loadKnowledgeBase]);

  // 加载大纲规则
  const loadOutlineRules = useCallback(async () => {
    try {
      setIsLoadingOutlineRules(true);
      const storedRules = localStorage.getItem('currentOutlineRules');
      if (storedRules) {
        const rules = JSON.parse(storedRules);
        setOutlineRules(Array.isArray(rules) ? rules : []);
      } else {
        setOutlineRules([]);
      }
    } catch (error) {
      console.error('加载大纲规则失败:', error);
      setOutlineRules([]);
    } finally {
      setIsLoadingOutlineRules(false);
    }
  }, []);

  // 当需要加载大纲规则时
  useEffect(() => {
    if (targetContext === 'outlineContext' && open) {
      loadOutlineRules();
    }
  }, [targetContext, open, loadOutlineRules]);

  const handleItemSelection = (id: string, type: string, label: string) => {
    const isSelected = selectedItems.some(item => item.id === id && item.type === type);

    if (isSelected) {
      setSelectedItems(prev => prev.filter(item => !(item.id === id && item.type === type)));
    } else {
      setSelectedItems(prev => [...prev, { id, type, label }]);
    }
  };

  const handleNovelSelect = (id: string) => {
    setSelectedNovelId(id);
  };

  const handleImport = () => {
    if (selectedItems.length === 0) {
      toast.error('请选择要导入的内容');
      return;
    }

    try {
      let content = '';
      
      if (sourceType === 'novel') {
        // 处理小说库导入 - 使用格式化函数
        if (!selectedNovelId) {
          toast.error('请选择小说');
          return;
        }
        
        const selectedNovel = novels.find(n => n.id === selectedNovelId);
        if (!selectedNovel) {
          toast.error('选择的小说不存在');
          return;
        }

        // 处理摘要
        let summary = '';
        if (selectedItems.some(item => item.id === "summary" && item.type === "summary")) {
          summary = selectedNovel.summary || '';
        }

        // 处理章节
        const selectedChapters = selectedItems
          .filter(item => item.type === "chapter")
          .map(item => {
            const chapter = selectedNovel.chapters.find(chapter => chapter.id === item.id);
            return chapter ? {
              title: chapter.title,
              content: chapter.content || ''
            } : null;
          })
          .filter(Boolean) as Array<{ title: string; content: string }>;

        content = formatNovelImport(selectedNovel.title, summary, selectedChapters);
        
      } else if (sourceType === 'knowledge-entries') {
        // 处理知识库条目导入 - 使用格式化函数
        const selectedEntries = selectedItems.filter(item => item.type === 'knowledge-entry');
        
        if (selectedEntries.length === 0) {
          toast.error('请选择知识库条目');
          return;
        }
        
        const entries = parseKnowledgeBaseContent(knowledgeBaseContent);
        
        if (entries.length === 0) {
          toast.error('知识库内容解析失败');
          return;
        }
        
        const selectedKnowledgeEntries = selectedEntries.map(item => {
          const entryIndex = parseInt(item.id.replace('kb-', ''));
          return entries[entryIndex];
        }).filter(Boolean);

        content = formatKnowledgeBaseImport(selectedKnowledgeEntries);
        
      } else if (sourceType === 'outlineRules') {
        // 处理大纲规则导入 - 使用格式化函数
        const selectedRules = selectedItems
          .filter(item => item.type === 'outline-rule')
          .map(item => {
            const ruleIndex = parseInt(item.id.replace('rule-', ''));
            return outlineRules[ruleIndex];
          })
          .filter(Boolean);

        content = formatOutlineRulesImport(selectedRules);
        
      } else if (sourceType === 'tagFiles') {
        // 处理标签维度文件导入 - 使用格式化函数
        const selectedTagFiles = selectedItems.filter(item => item.type === 'tagfile');
        
        if (selectedTagFiles.length === 0) {
          toast.error('请选择标签维度文件');
          return;
        }
        
        const tagFiles = selectedTagFiles.map(item => {
          const fileId = item.id.replace('tagfile-', '');
          const file = TagDimensionsFileService.getFileById(fileId);
          return file ? {
            name: file.name,
            content: file.content
          } : null;
        }).filter(Boolean) as Array<{ name: string; content: string }>;

        content = formatTagFileImport(tagFiles);
        
      } else if (sourceType === 'outlineFiles') {
        // 处理大纲文件导入 - 使用格式化函数
        const selectedOutlineFiles = selectedItems.filter(item => item.type === 'outline-file');
        
        const outlineFiles = selectedOutlineFiles.map(item => {
          const fileId = item.id.replace('outline-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          return file ? {
            name: file.name,
            content: file.content,
            outlineContent: file.outlineContent
          } : null;
        }).filter(Boolean) as Array<{ name: string; content?: string; outlineContent?: string }>;

        content = formatOutlineFileImport(outlineFiles);
        
      } else if (sourceType === 'outline-rule-files') {
        // 处理大纲规则文件导入 - 使用格式化函数
        const selectedRuleFiles = selectedItems.filter(item => item.type === 'outline-rule-file');
        
        const allRules: OutlineRule[] = [];
        selectedRuleFiles.forEach(item => {
          const fileId = item.id.replace('rule-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          if (file && file.rules) {
            allRules.push(...file.rules);
          }
        });

        content = formatOutlineRulesImport(allRules);
      }

      if (!content.trim()) {
        toast.error('没有生成任何内容，请检查选择的条目');
        return;
      }

      console.log('格式化后的导入内容:', content);
      onImport(content, targetContext);
      onOpenChange(false);
      toast.success(`已成功导入 ${selectedItems.length} 个条目`);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  // 渲染内容选择器
  const renderContentSelector = () => {
    if (sourceType === 'novel') {
      return (
        <NovelSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      );
    } else if (sourceType === 'knowledge-entries') {
      return (
        <KnowledgeBaseEntrySelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      );
    } else if (sourceType === 'tagFiles') {
      return (
        <TagFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      );
    } else if (sourceType === 'outlineRules') {
      return (
        <OutlineRulesList
          outlineRules={outlineRules}
          isLoading={isLoadingOutlineRules}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      );
    } else if (sourceType === 'outlineFiles') {
      return (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={false}
        />
      );
    } else if (sourceType === 'outline-rule-files') {
      return (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={true}
        />
      );
    }
    
    return null;
  };

  return (
    <div className="space-y-6">
      <DialogHeader>
        <DialogTitle>导入内容到{targetContext === 'tagsContext' ? '标签维度AI上下文环境' : '上下文环境'}</DialogTitle>
      </DialogHeader>

      {/* 导入源选择器 */}
      <ImportSourceSelector
        targetContext={targetContext}
        sourceType={sourceType}
        onSourceChange={setSourceType}
      />

      {/* 内容选择器 */}
      {sourceType === 'novel' && (
        <NovelSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          selectedNovelId={selectedNovelId}
          onNovelSelect={handleNovelSelect}
        />
      )}
      
      {sourceType === 'knowledge-entries' && (
        <KnowledgeBaseEntrySelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'tagFiles' && (
        <TagFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'outlineRules' && (
        <OutlineRulesList
          outlineRules={outlineRules}
          isLoading={isLoadingOutlineRules}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}
      
      {sourceType === 'outlineFiles' && (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={false}
        />
      )}
      
      {sourceType === 'outline-rule-files' && (
        <OutlineFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isForRules={true}
        />
      )}

      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button 
          onClick={handleImport}
          disabled={selectedItems.length === 0}
        >
          导入选中内容 ({selectedItems.length})
        </Button>
      </DialogFooter>
    </div>
  );
};

export default ImportDialogContent;
