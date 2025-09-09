import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Search, Replace, X } from 'lucide-react';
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

  // 搜索匹配项
  useEffect(() => {
    if (!searchText) {
      setSearchResults([]);
      setCurrentIndex(-1);
      return;
    }

    const results: SearchResult[] = [];
    const searchValue = caseSensitive ? searchText : searchText.toLowerCase();
    
    if (searchScope === 'current' && currentChapter) {
      // 只搜索当前章节
      const contentValue = caseSensitive ? currentChapter.content : currentChapter.content.toLowerCase();
      let index = 0;
      while (index < contentValue.length) {
        const foundIndex = contentValue.indexOf(searchValue, index);
        if (foundIndex === -1) break;
        
        // 获取上下文
        const contextStart = Math.max(0, foundIndex - 10);
        const contextEnd = Math.min(contentValue.length, foundIndex + searchText.length + 10);
        const contextText = currentChapter.content.substring(contextStart, contextEnd);
        
        results.push({
          chapterId: currentChapter.id,
          chapterTitle: currentChapter.title,
          index: foundIndex,
          text: contextText
        });
        index = foundIndex + 1;
      }
    } else if (searchScope === 'all') {
      // 搜索所有章节
      allChapters.forEach(chapter => {
        const contentValue = caseSensitive ? chapter.content : chapter.content.toLowerCase();
        let index = 0;
        while (index < contentValue.length) {
          const foundIndex = contentValue.indexOf(searchValue, index);
          if (foundIndex === -1) break;
          
          // 获取上下文
          const contextStart = Math.max(0, foundIndex - 10);
          const contextEnd = Math.min(contentValue.length, foundIndex + searchText.length + 10);
          const contextText = chapter.content.substring(contextStart, contextEnd);
          
          results.push({
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            index: foundIndex,
            text: contextText
          });
          index = foundIndex + 1;
        }
      });
    }
    
    setSearchResults(results);
    setCurrentIndex(results.length > 0 ? 0 : -1);
  }, [searchText, searchScope, currentChapter, allChapters, caseSensitive]);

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
    
    const newContent = 
      chapter.content.substring(0, currentResult.index) +
      replaceText +
      chapter.content.substring(currentResult.index + searchText.length);
    
    onContentChange(chapter.id, newContent);
    toast.success('替换成功');
  };

  const handleReplaceAll = () => {
    if (searchResults.length === 0 || !searchText) return;
    
    let replacedCount = 0;
    const searchValue = caseSensitive ? searchText : searchText.toLowerCase();
    
    if (searchScope === 'current' && currentChapter) {
      // 只替换当前章节
      const contentValue = caseSensitive ? currentChapter.content : currentChapter.content.toLowerCase();
      let newContent = currentChapter.content;
      
      // 从后往前替换，避免索引变化问题
      const currentChapterResults = searchResults.filter(r => r.chapterId === currentChapter.id);
      for (let i = currentChapterResults.length - 1; i >= 0; i--) {
        const result = currentChapterResults[i];
        newContent = 
          newContent.substring(0, result.index) +
          replaceText +
          newContent.substring(result.index + searchText.length);
        replacedCount++;
      }
      
      onContentChange(currentChapter.id, newContent);
    } else if (searchScope === 'all') {
      // 替换所有章节
      const chapterGroups = new Map<string, SearchResult[]>();
      searchResults.forEach(result => {
        if (!chapterGroups.has(result.chapterId)) {
          chapterGroups.set(result.chapterId, []);
        }
        chapterGroups.get(result.chapterId)!.push(result);
      });
      
      chapterGroups.forEach((results, chapterId) => {
        const chapter = allChapters.find(c => c.id === chapterId);
        if (!chapter) return;
        
        let newContent = chapter.content;
        
        // 从后往前替换，避免索引变化问题
        for (let i = results.length - 1; i >= 0; i--) {
          const result = results[i];
          newContent = 
            newContent.substring(0, result.index) +
            replaceText +
            newContent.substring(result.index + searchText.length);
          replacedCount++;
        }
        
        onContentChange(chapterId, newContent);
      });
    }
    
    toast.success(`已替换 ${replacedCount} 处`);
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
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
                className="rounded"
              />
              区分大小写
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
              上一个
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleNext}
              disabled={searchResults.length === 0 || disabled}
            >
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

          {/* 统计信息 */}
          {searchText && (
            <div className="text-sm text-muted-foreground">
              {searchResults.length > 0 
                ? `找到 ${searchResults.length} 处匹配${searchScope === 'all' ? '（跨多个章节）' : ''}`
                : '未找到匹配内容'
              }
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};