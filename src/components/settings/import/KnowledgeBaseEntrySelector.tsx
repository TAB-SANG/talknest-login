
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useKnowledgeBase } from '@/hooks/settings/useKnowledgeBase';
import { useAuth } from '@/hooks/useAuth';
import { ImportedItem } from './types';
import { parseKnowledgeBaseContent } from '@/utils/knowledgeBaseUtils';

interface KnowledgeBaseEntry {
  id: string;
  axis: string;
  tag: string;
  explanation: string;
  examples: string;
}

interface KnowledgeBaseEntrySelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const KnowledgeBaseEntrySelector: React.FC<KnowledgeBaseEntrySelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const { user } = useAuth();
  const { knowledgeBaseContent, loadKnowledgeBase } = useKnowledgeBase(user, async () => {});
  const [entries, setEntries] = useState<KnowledgeBaseEntry[]>([]);

  // 加载知识库内容 (只在用户存在时加载一次)
  useEffect(() => {
    if (user) {
      loadKnowledgeBase().catch(console.error);
    }
  }, [user]); // 移除 loadKnowledgeBase 依赖避免循环

  // 解析知识库内容
  useEffect(() => {
    if (knowledgeBaseContent) {
      console.log('解析知识库内容:', knowledgeBaseContent);
      const parsedEntries = parseKnowledgeBaseContent(knowledgeBaseContent);
      console.log('解析结果:', parsedEntries);
      setEntries(parsedEntries);
    }
  }, [knowledgeBaseContent]);

  if (!knowledgeBaseContent) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>暂无知识库内容</p>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => loadKnowledgeBase()}
          className="mt-2"
        >
          刷新知识库
        </Button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>知识库内容解析失败或为空</p>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => loadKnowledgeBase()}
          className="mt-2"
        >
          重新加载
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">
          选择标签条目 ({entries.length} 个可用)
        </Label>
        <div className="text-xs text-muted-foreground">
          已选择: {selectedItems.filter(item => item.type === 'knowledge-entry').length}
        </div>
      </div>

      <ScrollArea className="h-[400px] border rounded-md p-4">
        <div className="space-y-3">
          {entries.map((entry, index) => {
            const isSelected = selectedItems.some(
              item => item.id === entry.id && item.type === 'knowledge-entry'
            );

            return (
              <div key={entry.id} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={entry.id}
                    checked={isSelected}
                    onCheckedChange={() => 
                      onItemSelection(
                        entry.id, 
                        'knowledge-entry', 
                        `${entry.axis}: ${entry.tag}`
                      )
                    }
                  />
                  <Label 
                    htmlFor={entry.id} 
                    className="text-sm font-medium cursor-pointer flex-1"
                  >
                    {entry.axis}: {entry.tag}
                  </Label>
                </div>
                
                {entry.explanation && (
                  <div className="text-xs text-muted-foreground pl-6">
                    <strong>解释:</strong> {entry.explanation.substring(0, 100)}
                    {entry.explanation.length > 100 && '...'}
                  </div>
                )}
                
                {entry.examples && (
                  <div className="text-xs text-muted-foreground pl-6">
                    <strong>示例:</strong> {entry.examples.substring(0, 100)}
                    {entry.examples.length > 100 && '...'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

export default KnowledgeBaseEntrySelector;
