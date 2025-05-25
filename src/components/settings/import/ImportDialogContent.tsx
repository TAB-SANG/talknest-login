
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
import { OutlineFileService } from '@/services/OutlineFileService';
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
          setSourceType('novel'); // 标签维度AI默认选择小说库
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
      
      if (sourceType === 'knowledge-entries') {
        // 处理知识库条目导入
        const selectedEntries = selectedItems.filter(item => item.type === 'knowledge-entry');
        
        // 解析知识库内容获取条目
        const entries = parseKnowledgeBaseEntries(knowledgeBaseContent);
        
        selectedEntries.forEach(item => {
          const entryIndex = parseInt(item.id.replace('kb-', ''));
          const entry = entries[entryIndex];
          
          if (entry) {
            content += `## ${entry.axis}: ${entry.tag}\n\n`;
            if (entry.explanation) {
              content += `### 解释\n${entry.explanation}\n`;
            }
            if (entry.examples) {
              content += `### 示例\n${entry.examples}\n`;
            }
            content += '\n';
          }
        });
      } else if (sourceType === 'outlineRules') {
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
            (rule.novel_types ? `适用小说类型: ${rule.novel_types}\n` : '') + '\n';
        }).join('\n');
      } else if (sourceType === 'tagFiles') {
        // 处理标签维度文件导入
        const selectedTagFiles = selectedItems.filter(item => item.type === 'tagfile');
        
        selectedTagFiles.forEach(item => {
          const storedFiles = localStorage.getItem('tagDimensionFiles');
          if (storedFiles) {
            const files = JSON.parse(storedFiles);
            const fileId = item.id.replace('tagfile-', '');
            const file = files.find((f: any) => f.id === fileId);
            if (file) {
              content += `# 标签维度文件: ${file.name}\n\n${file.content}\n\n`;
            }
          }
        });
      } else if (sourceType === 'outlineFiles') {
        // 处理大纲文件导入
        const selectedOutlineFiles = selectedItems.filter(item => item.type === 'outline-file');
        
        selectedOutlineFiles.forEach(item => {
          const fileId = item.id.replace('outline-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          if (file && (file.content || file.outlineContent)) {
            content += `# 大纲文件: ${file.name}\n\n${file.content || file.outlineContent}\n\n`;
          }
        });
      } else if (sourceType === 'outline-rule-files') {
        // 处理大纲规则文件导入
        const selectedRuleFiles = selectedItems.filter(item => item.type === 'outline-rule-file');
        
        selectedRuleFiles.forEach(item => {
          const fileId = item.id.replace('rule-file-', '');
          const file = OutlineFileService.getFileById(fileId);
          if (file && file.rules) {
            content += `# 大纲规则文件: ${file.name}\n\n`;
            file.rules.forEach(rule => {
              content += `## ${rule.rule_name}\n${rule.explanation}\n参数: ${rule.parameters.join(', ')}\n` +
                (rule.purpose ? `用处: ${rule.purpose}\n` : '') +
                (rule.content ? `内容: ${rule.content}\n` : '') +
                (rule.chapter_cycle ? `章节周期: ${rule.chapter_cycle}\n` : '') +
                (rule.placement ? `放置位置: ${rule.placement}\n` : '') +
                (rule.reader_attraction ? `如何吸引读者: ${rule.reader_attraction}\n` : '') +
                (rule.novel_types ? `适用小说类型: ${rule.novel_types}\n` : '') + '\n';
            });
            content += '\n';
          }
        });
      }
      // 其他类型的导入逻辑保持不变...

      onImport(content, targetContext);
    } catch (error) {
      console.error('导入内容失败:', error);
      toast.error('导入内容失败');
    }
  };

  // 解析知识库内容的辅助函数
  const parseKnowledgeBaseEntries = (content: string) => {
    try {
      const lines = content.split('\n');
      const parsedEntries: any[] = [];
      let currentEntry: any = {};
      let currentSection = '';

      for (const line of lines) {
        if (line.startsWith('## ')) {
          // 保存前一个条目
          if (currentEntry.axis && currentEntry.tag) {
            parsedEntries.push({
              id: `kb-${parsedEntries.length}`,
              axis: currentEntry.axis,
              tag: currentEntry.tag,
              explanation: currentEntry.explanation || '',
              examples: currentEntry.examples || ''
            });
          }
          
          // 开始新条目
          const axisParts = line.substring(3).split(':');
          if (axisParts.length >= 2) {
            currentEntry = {
              axis: axisParts[0].trim(),
              tag: axisParts.slice(1).join(':').trim(),
              explanation: '',
              examples: ''
            };
          }
          currentSection = '';
        } else if (line.startsWith('### 解释')) {
          currentSection = 'explanation';
        } else if (line.startsWith('### 示例')) {
          currentSection = 'examples';
        } else if (currentEntry && line.trim()) {
          if (currentSection === 'explanation') {
            currentEntry.explanation = (currentEntry.explanation || '') + line + '\n';
          } else if (currentSection === 'examples') {
            currentEntry.examples = (currentEntry.examples || '') + line + '\n';
          }
        }
      }

      // 保存最后一个条目
      if (currentEntry.axis && currentEntry.tag) {
        parsedEntries.push({
          id: `kb-${parsedEntries.length}`,
          axis: currentEntry.axis,
          tag: currentEntry.tag,
          explanation: currentEntry.explanation || '',
          examples: currentEntry.examples || ''
        });
      }

      return parsedEntries;
    } catch (error) {
      console.error('解析知识库内容失败:', error);
      return [];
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
        <DialogTitle>导入内容</DialogTitle>
      </DialogHeader>

      {/* 导入源选择器 */}
      <ImportSourceSelector
        targetContext={targetContext}
        sourceType={sourceType}
        onSourceChange={setSourceType}
      />

      {/* 内容选择器 */}
      {renderContentSelector()}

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
