import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { BookOpen, ChevronDown, ChevronRight, Download, X } from 'lucide-react';
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

interface NovelChapter {
  id: string;
  title: string;
  content: string;
}

interface LocalNovel {
  id: string;
  title: string;
  chapters: NovelChapter[];
  collapsed: boolean;
}

interface SummaryImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (content: string, sourceNote: string) => void;
}

export const SummaryImportDialog: React.FC<SummaryImportDialogProps> = ({
  open,
  onOpenChange,
  onImport
}) => {
  const [novels, setNovels] = useState<LocalNovel[]>([]);
  const [selectedChapters, setSelectedChapters] = useState<{novelId: string, chapterIds: string[]}[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载小说数据
  const loadNovels = () => {
    setLoading(true);
    try {
      const stored = localStorage.getItem('novels');
      if (stored) {
        const novelsData: Novel[] = JSON.parse(stored);
        const localNovels: LocalNovel[] = novelsData.map(novel => ({
          id: novel.id,
          title: novel.title,
          chapters: novel.chapters.map(chapter => ({
            id: chapter.id,
            title: chapter.title,
            content: chapter.content || ''
          })),
          collapsed: false
        }));
        setNovels(localNovels);
      }
    } catch (error) {
      console.error('加载小说失败:', error);
      toast.error('加载小说失败');
    } finally {
      setLoading(false);
    }
  };

  // 切换小说折叠状态
  const toggleNovelCollapse = (novelId: string) => {
    setNovels(prev => prev.map(novel => 
      novel.id === novelId ? { ...novel, collapsed: !novel.collapsed } : novel
    ));
  };

  // 切换章节选择
  const toggleChapterSelection = (novelId: string, chapterId: string) => {
    setSelectedChapters(prev => {
      const existingNovel = prev.find(item => item.novelId === novelId);
      if (existingNovel) {
        const isSelected = existingNovel.chapterIds.includes(chapterId);
        if (isSelected) {
          return prev.map(item => 
            item.novelId === novelId 
              ? { ...item, chapterIds: item.chapterIds.filter(id => id !== chapterId) }
              : item
          );
        } else {
          return prev.map(item => 
            item.novelId === novelId 
              ? { ...item, chapterIds: [...item.chapterIds, chapterId] }
              : item
          );
        }
      } else {
        return [...prev, { novelId, chapterIds: [chapterId] }];
      }
    });
  };

  // 检查章节是否被选中
  const isChapterSelected = (novelId: string, chapterId: string) => {
    const novel = selectedChapters.find(item => item.novelId === novelId);
    return novel?.chapterIds.includes(chapterId) || false;
  };

  // 获取选中的章节总数
  const getTotalSelectedChapters = () => {
    return selectedChapters.reduce((sum, novel) => sum + novel.chapterIds.length, 0);
  };

  // 获取选中的小说数
  const getTotalSelectedNovels = () => {
    return selectedChapters.filter(item => item.chapterIds.length > 0).length;
  };

  // 处理导入
  const handleImport = () => {
    const totalSelected = getTotalSelectedChapters();
    if (totalSelected === 0) {
      toast.error('请选择要导入的章节');
      return;
    }

    // 构建导入内容
    let importContent = '';
    let sourceNotes: string[] = [];
    
    selectedChapters.forEach(item => {
      const novel = novels.find(n => n.id === item.novelId);
      if (!novel) return;
      
      const selectedChaptersList = item.chapterIds.map(chId => {
        const chapter = novel.chapters.find(ch => ch.id === chId);
        return chapter;
      }).filter(Boolean);
      
      if (selectedChaptersList.length > 0) {
        importContent += `《${novel.title}》\n\n`;
        selectedChaptersList.forEach((chapter, index) => {
          const chapterIndex = novel.chapters.findIndex(ch => ch.id === chapter!.id);
          importContent += `第${chapterIndex + 1}章 ${chapter!.title}\n\n${chapter!.content}\n\n`;
        });
        importContent += '\n---\n\n';
        
        // 构建源注释
        const chapterNumbers = item.chapterIds.map(chId => {
          const chapterIndex = novel.chapters.findIndex(ch => ch.id === chId);
          return chapterIndex + 1;
        }).sort((a, b) => a - b);
        
        const rangeText = chapterNumbers.length > 1 
          ? `${chapterNumbers[0]}-${chapterNumbers[chapterNumbers.length - 1]}章`
          : `${chapterNumbers[0]}章`;
        
        sourceNotes.push(`《${novel.title}》${rangeText}`);
      }
    });

    const sourceNote = sourceNotes.join(' + ');
    
    onImport(importContent.trim(), `来源：${sourceNote}`);
    toast.success('导入成功');
    onOpenChange(false);
  };

  // 清空选择
  const clearSelection = () => {
    setSelectedChapters([]);
  };

  useEffect(() => {
    if (open) {
      loadNovels();
      setSelectedChapters([]);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            从小说库导入
          </DialogTitle>
        </DialogHeader>

        {/* 选择状态和操作 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {getTotalSelectedChapters() > 0 && (
              <Badge variant="secondary">
                已选择 {getTotalSelectedChapters()} 章节 ({getTotalSelectedNovels()} 小说)
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {getTotalSelectedChapters() > 0 && (
              <Button variant="outline" size="sm" onClick={clearSelection}>
                <X className="w-4 h-4 mr-1" />
                清空选择
              </Button>
            )}
            <Button 
              onClick={handleImport}
              disabled={getTotalSelectedChapters() === 0}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              导入选中内容
            </Button>
          </div>
        </div>

        {/* 小说列表 */}
        <ScrollArea className="flex-1">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              加载中...
            </div>
          ) : novels.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto" />
              <div>
                <h3 className="font-medium mb-2">暂无小说</h3>
                <p className="text-sm text-muted-foreground">
                  请先在小说库中创建小说和章节
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {novels.map((novel) => (
                <div key={novel.id} className="border rounded-lg p-3">
                  {/* 小说标题行 */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleNovelCollapse(novel.id)}
                        className="p-1 h-6 w-6"
                      >
                        {novel.collapsed ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </Button>
                      <BookOpen className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">{novel.title}</span>
                      <Badge variant="outline" className="text-xs">
                        {novel.chapters.length} 章节
                      </Badge>
                    </div>
                  </div>
                  
                  {/* 章节列表 */}
                  {!novel.collapsed && (
                    <div className="space-y-1 ml-6">
                      {novel.chapters.length === 0 ? (
                        <div className="text-center py-4">
                          <p className="text-sm text-muted-foreground">暂无章节</p>
                        </div>
                      ) : (
                        novel.chapters.map((chapter, index) => (
                          <div
                            key={chapter.id}
                            className={`flex items-center gap-3 p-2 rounded border-l-2 transition-colors cursor-pointer ${
                              isChapterSelected(novel.id, chapter.id)
                                ? 'border-l-primary bg-primary/5'
                                : 'border-l-muted hover:bg-muted/50'
                            }`}
                            onClick={() => toggleChapterSelection(novel.id, chapter.id)}
                          >
                            <Checkbox
                              checked={isChapterSelected(novel.id, chapter.id)}
                              onChange={() => {}}
                              className="pointer-events-none"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  第{index + 1}章
                                </span>
                                <span className="text-sm font-medium">
                                  {chapter.title}
                                </span>
                                <Badge variant="secondary" className="text-xs">
                                  {chapter.content.length}字
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};