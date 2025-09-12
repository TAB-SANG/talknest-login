import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Search, Replace, X, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';

interface Chapter {
  id: string;
  title: string;
  content: string;
}

interface SearchResult {
  chapterId: string;
  chapterTitle: string;
  index: number;
  text: string;
}

interface SearchReplaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentChapter: Chapter | null;
  allChapters: Chapter[];
  onContentChange: (chapterId: string, newContent: string) => void;
  disabled?: boolean;
}

export const SearchReplaceDialog: React.FC<SearchReplaceDialogProps> = ({
  open,
  onOpenChange,
  currentChapter,
  allChapters,
  onContentChange,
  disabled = false
}) => {
  const [searchText, setSearchText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  // 搜索匹配项
  useEffect(() => {
    if (!searchText) {
      setSearchResults([]);
      setCurrentIndex(-1);
      return;
    }

    const results: SearchResult[] = [];
    
    try {
      // 创建搜索模式
      let searchPattern: RegExp;
      if (useRegex) {
        const flags = caseSensitive ? 'g' : 'gi';
        searchPattern = new RegExp(searchText, flags);
      } else {
        let escapedText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (wholeWord) {
          escapedText = `\\b${escapedText}\\b`;
        }
        const flags = caseSensitive ? 'g' : 'gi';
        searchPattern = new RegExp(escapedText, flags);
      }

      const searchChapters = searchScope === 'current' && currentChapter ? [currentChapter] : allChapters;
      
      searchChapters.forEach(chapter => {
        const matches = Array.from(chapter.content.matchAll(searchPattern));
        matches.forEach(match => {
          if (match.index !== undefined) {
            // 获取上下文
            const contextStart = Math.max(0, match.index - 20);
            const contextEnd = Math.min(chapter.content.length, match.index + match[0].length + 20);
            const contextText = chapter.content.substring(contextStart, contextEnd);
            
            results.push({
              chapterId: chapter.id,
              chapterTitle: chapter.title,
              index: match.index,
              text: contextText
            });
          }
        });
      });
      
      setSearchResults(results);
      setCurrentIndex(results.length > 0 ? 0 : -1);
    } catch (error) {
      // 正则表达式错误
      console.error('搜索模式错误:', error);
      setSearchResults([]);
      setCurrentIndex(-1);
    }
  }, [searchText, searchScope, currentChapter, allChapters, caseSensitive, useRegex, wholeWord]);

  const handleNext = () => {
    if (searchResults.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % searchResults.length);
  };

  const handlePrevious = () => {
    if (searchResults.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
  };

  const handleReplace = () => {
    if (currentIndex === -1 || searchResults.length === 0 || !searchText) return;
    
    const currentResult = searchResults[currentIndex];
    const chapter = searchScope === 'current' ? currentChapter : allChapters.find(c => c.id === currentResult.chapterId);
    
    if (!chapter) return;
    
    try {
      let newContent: string;
      if (useRegex) {
        // 正则替换
        let searchPattern: RegExp;
        const flags = caseSensitive ? 'g' : 'gi';
        searchPattern = new RegExp(searchText, flags);
        newContent = chapter.content.replace(searchPattern, replaceText);
      } else {
        // 普通替换
        let escapedText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (wholeWord) {
          escapedText = `\\b${escapedText}\\b`;
        }
        const flags = caseSensitive ? 'g' : 'gi';
        const searchPattern = new RegExp(escapedText, flags);
        newContent = chapter.content.replace(searchPattern, replaceText);
      }
      
      onContentChange(chapter.id, newContent);
      toast.success('替换成功');
    } catch (error) {
      console.error('替换失败:', error);
      toast.error('替换失败，请检查正则表达式');
    }
  };

  const handleReplaceAll = () => {
    if (searchResults.length === 0 || !searchText) return;
    
    let replacedCount = 0;
    
    try {
      // 创建搜索模式
      let searchPattern: RegExp;
      if (useRegex) {
        const flags = caseSensitive ? 'g' : 'gi';
        searchPattern = new RegExp(searchText, flags);
      } else {
        let escapedText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (wholeWord) {
          escapedText = `\\b${escapedText}\\b`;
        }
        const flags = caseSensitive ? 'g' : 'gi';
        searchPattern = new RegExp(escapedText, flags);
      }

      const chaptersToReplace = searchScope === 'current' && currentChapter ? [currentChapter] : allChapters;
      
      chaptersToReplace.forEach(chapter => {
        const originalContent = chapter.content;
        const newContent = originalContent.replace(searchPattern, replaceText);
        
        if (newContent !== originalContent) {
          // 计算替换次数
          const beforeMatches = Array.from(originalContent.matchAll(searchPattern));
          replacedCount += beforeMatches.length;
          
          onContentChange(chapter.id, newContent);
        }
      });
      
      toast.success(`已替换 ${replacedCount} 处`);
    } catch (error) {
      console.error('批量替换失败:', error);
      toast.error('批量替换失败，请检查正则表达式');
    }
  };

  const getCurrentMatchText = () => {
    if (currentIndex === -1 || searchResults.length === 0) return '';
    const current = searchResults[currentIndex];
    return `${currentIndex + 1} / ${searchResults.length} (${current.chapterTitle})`;
  };

  const getCurrentResultInfo = () => {
    if (currentIndex === -1 || searchResults.length === 0) return null;
    return searchResults[currentIndex];
  };

  // 键盘快捷键处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) {
          handlePrevious();
        } else {
          handleNext();
        }
      } else if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, searchResults.length]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            查找替换
          </DialogTitle>
          <DialogDescription>
            在当前章节或全文中查找并替换文字
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 搜索范围选择 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">搜索范围</label>
            <RadioGroup value={searchScope} onValueChange={(value: 'current' | 'all') => setSearchScope(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="current" id="current" />
                <Label htmlFor="current">当前章节</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all">全文（所有章节）</Label>
              </div>
            </RadioGroup>
          </div>
          
          <Separator />

          {/* 查找输入框 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">查找</label>
            <div className="relative">
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="输入要查找的文字"
                className="pr-24"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground min-w-[100px] text-right">
                {getCurrentMatchText()}
              </div>
            </div>
          </div>

          {/* 替换输入框 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">替换为</label>
            <Input
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="输入替换的文字"
            />
          </div>

          {/* 选项 */}
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="rounded"
              />
              区分大小写
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={wholeWord}
                onChange={(e) => setWholeWord(e.target.checked)}
                className="rounded"
                disabled={useRegex}
              />
              全词匹配
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useRegex}
                onChange={(e) => setUseRegex(e.target.checked)}
                className="rounded"
              />
              正则表达式
            </label>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrevious}
              disabled={searchResults.length === 0 || disabled}
            >
              <ArrowUp className="w-3 h-3 mr-1" />
              上一个
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleNext}
              disabled={searchResults.length === 0 || disabled}
            >
              <ArrowDown className="w-3 h-3 mr-1" />
              下一个
            </Button>
            <Button
              size="sm"
              onClick={handleReplace}
              disabled={currentIndex === -1 || !searchText || disabled}
            >
              <Replace className="w-3 h-3 mr-1" />
              替换
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={handleReplaceAll}
              disabled={searchResults.length === 0 || !searchText || disabled}
            >
              全部替换
            </Button>
          </div>

          {/* 当前匹配项详情 */}
          {getCurrentResultInfo() && (
            <div className="bg-muted p-3 rounded-lg space-y-2">
              <div className="text-sm font-medium">当前位置</div>
              <div className="text-xs text-muted-foreground">
                章节：{getCurrentResultInfo()?.chapterTitle}
              </div>
              <div className="text-sm bg-background p-2 rounded border">
                {getCurrentResultInfo()?.text}
              </div>
            </div>
          )}

          {/* 快捷键提示和统计信息 */}
          <div className="space-y-2">
            {searchText && (
              <div className="text-sm text-muted-foreground">
                {searchResults.length > 0 
                  ? `找到 ${searchResults.length} 处匹配${searchScope === 'all' ? '（跨多个章节）' : ''}`
                  : '未找到匹配内容'
                }
              </div>
            )}
            
            <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
              <div className="font-medium mb-1">快捷键：</div>
              <div>Enter - 查找下一个 | Shift+Enter - 查找上一个</div>
              <div>Ctrl+H - 打开查找替换 | Escape - 关闭对话框</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};