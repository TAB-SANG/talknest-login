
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
import { ImportedItem, ImportContextType } from './types';
import { OutlineRule } from '@/types/outline';
import ImportSourceSelector from './ImportSourceSelector';
import NovelSelector from './NovelSelector';
import KnowledgeBaseList from './KnowledgeBaseList';
import TagFilesSelector from './TagFilesSelector';
import OutlineRulesList from './OutlineRulesList';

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
  const [sourceType, setSourceType] = useState<string>('novel');
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);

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
          setSourceType('novel');
          break;
        case 'writingContext':
          setSourceType('novel');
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

  const handleImport = () => {
    if (selectedItems.length === 0) {
      toast.error('请选择要导入的内容');
      return;
    }

    try {
      let content = '';
      
      if (sourceType === 'outlineRules') {
        // 处理大纲规则导入
        const selectedRules = selectedItems
          .filter(item => item.type === 'outline-rule')
          .map(item => {
            const ruleIndex = parseInt(item.id.replace('rule-', ''));
            return outlineRules[ruleIndex];
          });

        content = selectedRules.map(rule => {
          return `## ${rule.rule_name}\n${rule.explanation}\n参数: ${rule.parameters.join(', ')}\n` +
            (rule.purpose ? `用处: ${rule.purpose}\n` : '') +
            (rule.content ? `内容: ${rule.content}\n` : '') +
            (rule.chapter_cycle ? `章节周期: ${rule.chapter_cycle}\n` : '') +
            (rule.placement ? `放置位置: ${rule.placement}\n` : '') +
            (rule.reader_attraction ? `如何吸引读者: ${rule.reader_attraction}\n` : '') +
            (rule.novel_types ? `适用小说类别: ${rule.novel_types}\n` : '');
        }).join('\n\n');
      } else {
        // 处理其他类型的导入
        content = selectedItems.map(item => item.label).join('\n');
      }

      onImport(content, targetContext);
      toast.success('导入成功');
      onOpenChange(false);
    } catch (error) {
      console.error('导入失败:', error);
      toast.error('导入失败');
    }
  };

  // 准备知识库条目
  const knowledgeBaseEntries = Object.entries(
    (knowledgeBaseContent || '')
      .split('## ')
      .reduce((acc: { [key: string]: any }, section) => {
        const [axis, ...rest] = section.split('\n');
        if (axis && rest.length > 0) {
          const tags = rest.filter(line => line.startsWith('### ')).map(line => line.replace('### ', ''));
          acc[axis] = tags;
        }
        return acc;
      }, {})
  ).map(([axis, tags]) => {
    return (tags as string[]).map(tag => ({ axis, tag }));
  }).flat();

  return (
    <>
      <DialogHeader>
        <DialogTitle>导入到{targetContext === 'tagsContext' ? '标签维度' : targetContext === 'writingContext' ? '写作' : targetContext === 'summaryContext' ? '摘要' : '大纲'}上下文</DialogTitle>
      </DialogHeader>

      <ImportSourceSelector
        targetContext={targetContext}
        sourceType={sourceType}
        onSourceChange={setSourceType}
      />

      {sourceType === 'novel' && (
        <NovelSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}

      {sourceType === 'knowledge' && targetContext === 'tagsContext' && (
        <KnowledgeBaseList
          knowledgeBaseEntries={knowledgeBaseEntries}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isLoadingKnowledgeBase={isLoadingKnowledgeBase}
        />
      )}

      {sourceType === 'tagFiles' && targetContext === 'writingContext' && (
        <TagFilesSelector
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
        />
      )}

      {sourceType === 'outlineRules' && targetContext === 'outlineContext' && (
        <OutlineRulesList
          outlineRules={outlineRules}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isLoading={isLoadingOutlineRules}
        />
      )}

      <DialogFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button onClick={handleImport}>导入</Button>
      </DialogFooter>
    </>
  );
};

export default ImportDialogContent;
