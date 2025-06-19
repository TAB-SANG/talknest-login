
import React, { useState, useEffect } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Novel } from '@/types/novel';
import { ImportedItem } from './types';

interface NovelSelectorProps {
  selectedItems: ImportedItem[];
  onItemSelection: (id: string, type: string, label: string) => void;
}

const NovelSelector: React.FC<NovelSelectorProps> = ({
  selectedItems,
  onItemSelection
}) => {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 直接从 localStorage 读取最新的小说数据
  useEffect(() => {
    const loadLatestNovels = () => {
      try {
        setIsLoading(true);
        const storedNovels = localStorage.getItem('novels');
        
        if (storedNovels) {
          const parsedNovels = JSON.parse(storedNovels);
          if (Array.isArray(parsedNovels)) {
            setNovels(parsedNovels);
            console.log('NovelSelector: 已加载最新小说数据，数量:', parsedNovels.length);
          } else {
            console.warn('NovelSelector: 小说数据格式错误');
            setNovels([]);
          }
        } else {
          console.log('NovelSelector: 未找到小说数据');
          setNovels([]);
        }
      } catch (error) {
        console.error('NovelSelector: 加载小说数据失败:', error);
        setNovels([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadLatestNovels();

    // 监听小说数据变化
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'novels') {
        console.log('NovelSelector: 检测到小说数据变化，重新加载');
        loadLatestNovels();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const isItemSelected = (id: string, type: string) => {
    return selectedItems.some(item => item.id === id && item.type === type);
  };

  if (isLoading) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        正在加载小说数据...
      </div>
    );
  }

  if (novels.length === 0) {
    return (
      <div className="text-center p-4 text-muted-foreground">
        没有找到小说，请先在小说库中创建小说
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="font-medium">选择要导入的内容（共 {novels.length} 本小说）</div>
      <ScrollArea className="max-h-[300px] p-2 border rounded-md">
        <div className="space-y-4">
          {novels.map((novel) => (
            <div key={novel.id} className="space-y-2">
              <div className="font-medium text-sm flex items-center justify-between">
                <span>{novel.title}</span>
                <span className="text-xs text-muted-foreground">
                  {novel.chapters.length} 章节
                </span>
              </div>
              
              {/* 小说摘要 - 使用统一的ID格式 */}
              {novel.summary && novel.summary.trim() && (
                <div className="flex items-center space-x-2 ml-4">
                  <Checkbox 
                    id={`summary-${novel.id}`}
                    checked={isItemSelected(novel.id, "summary")}
                    onCheckedChange={() => onItemSelection(
                      novel.id, 
                      "summary",
                      `${novel.title} - 摘要 (${novel.summary.length}字)`
                    )}
                  />
                  <label 
                    htmlFor={`summary-${novel.id}`} 
                    className="text-sm cursor-pointer flex-1"
                  >
                    摘要 ({novel.summary.length}字)
                  </label>
                </div>
              )}
              
              {/* 小说章节 - 使用统一的ID格式 */}
              {novel.chapters.length > 0 && novel.chapters.map((chapter, index) => (
                <div key={chapter.id} className="flex items-center space-x-2 ml-4">
                  <Checkbox 
                    id={`chapter-${chapter.id}`}
                    checked={isItemSelected(chapter.id, "chapter")}
                    onCheckedChange={() => onItemSelection(
                      chapter.id, 
                      "chapter",
                      `${novel.title} - 第${index + 1}章: ${chapter.title} (${chapter.content?.length || 0}字)`
                    )}
                  />
                  <label 
                    htmlFor={`chapter-${chapter.id}`} 
                    className="text-sm cursor-pointer flex-1"
                  >
                    第{index + 1}章: {chapter.title || `章节 ${index + 1}`}
                    <span className="text-xs text-muted-foreground ml-2">
                      ({chapter.content?.length || 0}字)
                    </span>
                  </label>
                </div>
              ))}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default NovelSelector;
