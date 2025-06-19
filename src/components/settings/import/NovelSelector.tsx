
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

  // 加载最新小说数据的函数
  const loadLatestNovels = () => {
    try {
      setIsLoading(true);
      const storedNovels = localStorage.getItem('novels');
      
      if (storedNovels) {
        const parsedNovels = JSON.parse(storedNovels);
        if (Array.isArray(parsedNovels)) {
          setNovels(parsedNovels);
          console.log('NovelSelector: 已加载最新小说数据，数量:', parsedNovels.length);
          console.log('NovelSelector: 小说列表:', parsedNovels.map(n => ({ id: n.id, title: n.title, chapters: n.chapters.length })));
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

  // 组件挂载时加载数据
  useEffect(() => {
    loadLatestNovels();

    // 监听 localStorage 变化
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'novels') {
        console.log('NovelSelector: 检测到小说数据变化，重新加载');
        loadLatestNovels();
      }
    };

    // 监听自定义事件（用于同一页面内的数据更新）
    const handleCustomUpdate = () => {
      console.log('NovelSelector: 检测到自定义更新事件，重新加载');
      loadLatestNovels();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('novelsUpdated', handleCustomUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('novelsUpdated', handleCustomUpdate);
    };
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
              
              {/* 小说摘要 - 使用小说ID */}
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
              
              {/* 小说章节 - 使用章节ID */}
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
