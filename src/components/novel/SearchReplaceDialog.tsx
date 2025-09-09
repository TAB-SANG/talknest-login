import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, Replace, X } from 'lucide-react';
import { toast } from 'sonner';

interface SearchReplaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  onContentChange: (newContent: string) => void;
  disabled?: boolean;
}

export const SearchReplaceDialog: React.FC<SearchReplaceDialogProps> = ({
  open,
  onOpenChange,
  content,
  onContentChange,
  disabled = false
}) => {
  const [searchText, setSearchText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [matches, setMatches] = useState<number[]>([]);
  const [caseSensitive, setCaseSensitive] = useState(false);

  // 搜索匹配项
  useEffect(() => {
    if (!searchText || !content) {
      setMatches([]);
      setCurrentIndex(-1);
      return;
    }

    const searchValue = caseSensitive ? searchText : searchText.toLowerCase();
    const contentValue = caseSensitive ? content : content.toLowerCase();
    const foundMatches: number[] = [];
    
    let index = 0;
    while (index < contentValue.length) {
      const foundIndex = contentValue.indexOf(searchValue, index);
      if (foundIndex === -1) break;
      foundMatches.push(foundIndex);
      index = foundIndex + 1;
    }
    
    setMatches(foundMatches);
    setCurrentIndex(foundMatches.length > 0 ? 0 : -1);
  }, [searchText, content, caseSensitive]);

  const handleNext = () => {
    if (matches.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % matches.length);
  };

  const handlePrevious = () => {
    if (matches.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const handleReplace = () => {
    if (currentIndex === -1 || matches.length === 0 || !searchText) return;
    
    const matchIndex = matches[currentIndex];
    const newContent = 
      content.substring(0, matchIndex) +
      replaceText +
      content.substring(matchIndex + searchText.length);
    
    onContentChange(newContent);
    toast.success('替换成功');
  };

  const handleReplaceAll = () => {
    if (matches.length === 0 || !searchText) return;
    
    const searchValue = caseSensitive ? searchText : searchText.toLowerCase();
    const contentValue = caseSensitive ? content : content.toLowerCase();
    
    let newContent = content;
    let replacedCount = 0;
    
    // 从后往前替换，避免索引变化问题
    for (let i = matches.length - 1; i >= 0; i--) {
      const matchIndex = matches[i];
      newContent = 
        newContent.substring(0, matchIndex) +
        replaceText +
        newContent.substring(matchIndex + searchText.length);
      replacedCount++;
    }
    
    onContentChange(newContent);
    toast.success(`已替换 ${replacedCount} 处`);
  };

  const getCurrentMatchText = () => {
    if (currentIndex === -1 || matches.length === 0) return '';
    return `${currentIndex + 1} / ${matches.length}`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="w-4 h-4" />
            查找替换
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 查找输入框 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">查找</label>
            <div className="relative">
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="输入要查找的文字"
                className="pr-20"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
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
              disabled={matches.length === 0 || disabled}
            >
              上一个
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleNext}
              disabled={matches.length === 0 || disabled}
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
              disabled={matches.length === 0 || !searchText || disabled}
            >
              全部替换
            </Button>
          </div>

          {/* 统计信息 */}
          {searchText && (
            <div className="text-sm text-muted-foreground">
              {matches.length > 0 
                ? `找到 ${matches.length} 处匹配`
                : '未找到匹配内容'
              }
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};