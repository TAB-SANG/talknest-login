import React, { useState, useCallback, useEffect } from 'react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import TabSelector from './TabSelector';
import KnowledgeBaseList from './KnowledgeBaseList';
import { useKnowledgeBase } from '@/hooks/settings/useKnowledgeBase';
import { useAuth } from '@/hooks/useAuth';
import { ImportedItem, ImportContextType } from './types';
import OutlineRulesList from './OutlineRulesList';
import { OutlineRule } from '@/types/outline';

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
  const [sourceType, setSourceType] = useState<'file' | 'novel' | 'knowledge'>('knowledge');
  const [fileContent, setFileContent] = useState('');
  const [selectedItems, setSelectedItems] = useState<ImportedItem[]>([]);

  // Knowledge Base state and operations
  const { isLoadingKnowledgeBase, knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});

  // 在组件内部添加大纲规则状态
  const [outlineRules, setOutlineRules] = useState<OutlineRule[]>([]);
  const [isLoadingOutlineRules, setIsLoadingOutlineRules] = useState(false);

  // 加载大纲规则的函数
  const loadOutlineRules = useCallback(async () => {
    try {
      setIsLoadingOutlineRules(true);
      // 这里应该从本地或服务器加载大纲规则
      // 示例实现
      const storedOutlines = localStorage.getItem('outlineFiles');
      if (storedOutlines) {
        const files = JSON.parse(storedOutlines);
        let allRules: OutlineRule[] = [];
        
        // 合并所有文件中的规则
        files.forEach((file: any) => {
          if (file.rules && Array.isArray(file.rules)) {
            allRules = [...allRules, ...file.rules];
          }
        });
        
        // 移除重复的规则
        const uniqueRules = allRules.filter((rule, index, self) =>
          index === self.findIndex((r) => r.rule_name === rule.rule_name)
        );
        
        setOutlineRules(uniqueRules);
      }
    } catch (error) {
      console.error('加载大纲规则失败:', error);
    } finally {
      setIsLoadingOutlineRules(false);
    }
  }, []);

  // 在useEffect中加载大纲规则
  useEffect(() => {
    if (targetContext === 'outlineContext' && open) {
      loadOutlineRules();
    }
  }, [targetContext, open, loadOutlineRules]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFileContent(e.target.value);
  };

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
      // 根据不同的上下文类型处理导入
      if (targetContext === 'outlineContext') {
        // 处理大纲规则导入
        const selectedRules = selectedItems
          .filter(item => item.type === 'outline-rule')
          .map(item => {
            const ruleIndex = parseInt(item.id.replace('rule-', ''));
            return outlineRules[ruleIndex];
          });

        // 将规则格式化为可导入的文本格式
        const formattedRules = selectedRules.map(rule => {
          return `## ${rule.rule_name}\n${rule.explanation}\n参数: ${rule.parameters.join(', ')}\n` +
            (rule.purpose ? `用处: ${rule.purpose}\n` : '') +
            (rule.content ? `内容: ${rule.content}\n` : '') +
            (rule.chapter_cycle ? `章节周期: ${rule.chapter_cycle}\n` : '') +
            (rule.placement ? `放置位置: ${rule.placement}\n` : '') +
            (rule.reader_attraction ? `如何吸引读者: ${rule.reader_attraction}\n` : '') +
            (rule.novel_types ? `适用小说类别: ${rule.novel_types}\n` : '');
        }).join('\n\n');

        onImport(formattedRules, targetContext);
      } else {
        // 处理其他类型的导入
        let content = '';
        if (sourceType === 'file') {
          content = fileContent;
        } else if (sourceType === 'knowledge') {
          content = selectedItems
            .filter(item => item.type === 'knowledge')
            .map(item => item.label)
            .join('\n');
        }

        onImport(content, targetContext);
      }
    } catch (error) {
      console.error('导入失败:', error);
      toast.error('导入失败');
    }
  };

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
    <DialogContent className="sm:max-w-[625px]">
      <DialogHeader>
        <DialogTitle>导入内容</DialogTitle>
      </DialogHeader>

      <TabSelector
        targetContext={targetContext}
        onSourceChange={setSourceType}
        sourceType={sourceType}
      />

      {sourceType === 'file' && (
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              文件内容
            </Label>
            <Textarea
              id="file-content"
              className="col-span-3"
              value={fileContent}
              onChange={handleTextareaChange}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="picture" className="text-right">
              上传文件
            </Label>
            <Input
              type="file"
              id="picture"
              className="col-span-3"
              onChange={handleFileChange}
            />
          </div>
        </div>
      )}

      {sourceType === 'knowledge' && targetContext === 'tagsContext' && (
        <KnowledgeBaseList
          knowledgeBaseEntries={knowledgeBaseEntries}
          selectedItems={selectedItems}
          onItemSelection={handleItemSelection}
          isLoadingKnowledgeBase={isLoadingKnowledgeBase}
        />
      )}

      {targetContext === 'outlineContext' && (
        <>
          <OutlineRulesList
            outlineRules={outlineRules}
            selectedItems={selectedItems}
            onItemSelection={handleItemSelection}
            isLoading={isLoadingOutlineRules}
          />
        </>
      )}

      <DialogFooter>
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          取消
        </Button>
        <Button onClick={handleImport}>导入</Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default ImportDialogContent;
