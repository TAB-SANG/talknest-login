
import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImportedItem } from './types';

interface KnowledgeEntry {
  id: number;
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
  const [knowledgeEntries, setKnowledgeEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadKnowledgeEntries = async () => {
      try {
        setLoading(true);
        // 从API或本地存储加载知识库条目
        // 这里需要根据实际的数据源进行调整
        const response = await fetch('/api/knowledge-base');
        if (response.ok) {
          const data = await response.json();
          setKnowledgeEntries(data);
        } else {
          // 如果API不可用，尝试从本地存储加载
          const localData = localStorage.getItem('knowledgeBase');
          if (localData) {
            setKnowledgeEntries(JSON.parse(localData));
          }
        }
      } catch (error) {
        console.error('加载知识库条目失败:', error);
        // 尝试从本地存储加载
        const localData = localStorage.getItem('knowledgeBase');
        if (localData) {
          setKnowledgeEntries(JSON.parse(localData));
        }
      } finally {
        setLoading(false);
      }
    };

    loadKnowledgeEntries();
  }, []);

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-4">
        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (knowledgeEntries.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        没有找到知识库条目
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择知识库条目（可多选）</div>
      <ScrollArea className="max-h-[300px] p-2 border rounded-md">
        <div className="space-y-2">
          {knowledgeEntries.map((entry) => (
            <div key={entry.id} className="flex items-start space-x-2 py-2 border-b last:border-b-0">
              <Checkbox 
                id={`knowledge-${entry.id}`}
                checked={isItemSelected(`knowledge-${entry.id}`, "knowledge-entry")}
                onCheckedChange={() => onItemSelection(
                  `knowledge-${entry.id}`, 
                  "knowledge-entry",
                  `${entry.axis} - ${entry.tag}`
                )}
                className="mt-1"
              />
              <label 
                htmlFor={`knowledge-${entry.id}`} 
                className="text-sm cursor-pointer flex-1 space-y-1"
              >
                <div className="font-medium">{entry.axis} - {entry.tag}</div>
                {entry.explanation && (
                  <div className="text-xs text-muted-foreground">{entry.explanation}</div>
                )}
                {entry.examples && (
                  <div className="text-xs text-blue-600">示例: {entry.examples}</div>
                )}
              </label>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default KnowledgeBaseEntrySelector;
