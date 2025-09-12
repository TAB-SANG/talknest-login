import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Search, Replace, X, ArrowUp, ArrowDown, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [isReplaceMode, setIsReplaceMode] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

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
      // 只替换当前选中的匹配项
      let newContent = chapter.content;
      const matchStart = currentResult.index;
      
      if (useRegex) {
        // 对于正则表达式，重新匹配确保位置正确
        const flags = caseSensitive ? 'g' : 'gi';
        const searchPattern = new RegExp(searchText, flags);
        const matches = Array.from(chapter.content.matchAll(searchPattern));
        
        if (matches[currentIndex] && matches[currentIndex].index === matchStart) {
          const match = matches[currentIndex];
          newContent = chapter.content.substring(0, match.index!) + 
                      replaceText + 
                      chapter.content.substring(match.index! + match[0].length);
        }
      } else {
        // 普通文本替换
        let escapedText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (wholeWord) {
          escapedText = `\\b${escapedText}\\b`;
        }
        const flags = caseSensitive ? 'g' : 'gi';
        const searchPattern = new RegExp(escapedText, flags);
        const match = searchPattern.exec(chapter.content.substring(matchStart));
        
        if (match && match.index === 0) {
          newContent = chapter.content.substring(0, matchStart) + 
                      replaceText + 
                      chapter.content.substring(matchStart + match[0].length);
        }
      }
      
      onContentChange(chapter.id, newContent);
      toast.success(`已替换第 ${currentIndex + 1} 处匹配`);
      
      // 自动跳到下一个
      if (currentIndex < searchResults.length - 1) {
        handleNext();
      }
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

  // 高亮显示匹配文本
  const highlightText = (text: string, highlight: string) => {
    if (!highlight || !text) return text;
    
    try {
      let searchPattern: RegExp;
      if (useRegex) {
        const flags = caseSensitive ? 'gi' : 'gi';
        searchPattern = new RegExp(`(${highlight})`, flags);
      } else {
        let escapedText = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (wholeWord) {
          escapedText = `\\b${escapedText}\\b`;
        }
        const flags = caseSensitive ? 'gi' : 'gi';
        searchPattern = new RegExp(`(${escapedText})`, flags);
      }
      
      return text.replace(searchPattern, '<mark class="bg-yellow-200 dark:bg-yellow-800">$1</mark>');
    } catch (error) {
      return text;
    }
  };

  // 重置所有设置
  const handleReset = () => {
    setSearchText('');
    setReplaceText('');
    setCaseSensitive(false);
    setUseRegex(false);
    setWholeWord(false);
    setCurrentIndex(-1);
    setSearchResults([]);
    searchInputRef.current?.focus();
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
      } else if (e.key === 'Tab' && isReplaceMode) {
        e.preventDefault();
        if (e.shiftKey) {
          searchInputRef.current?.focus();
        } else {
          replaceInputRef.current?.focus();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        handleReplace();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [open, searchResults.length, isReplaceMode]);

  // 对话框打开时自动聚焦搜索框
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }, 100);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              查找替换
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleReset}
                className="h-7 px-2"
                title="重置所有设置"
              >
                <RotateCcw className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="h-7 px-2 text-xs"
              >
                {showAdvanced ? '简化' : '高级'}
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 overflow-y-auto max-h-[70vh] pr-2">
          {/* 模式切换 */}
          <div className="flex items-center gap-2 pb-2 border-b">
            <Button
              size="sm"
              variant={!isReplaceMode ? "default" : "outline"}
              onClick={() => setIsReplaceMode(false)}
              className="h-7"
            >
              <Search className="w-3 h-3 mr-1" />
              查找
            </Button>
            <Button
              size="sm"
              variant={isReplaceMode ? "default" : "outline"}
              onClick={() => setIsReplaceMode(true)}
              className="h-7"
            >
              <Replace className="w-3 h-3 mr-1" />
              替换
            </Button>
          </div>

          {/* 搜索输入区 */}
          <div className="grid grid-cols-1 gap-3">
            {/* 查找输入框 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">查找内容</label>
                <div className="text-xs text-muted-foreground">
                  {searchText && (searchResults.length > 0 
                    ? `${searchResults.length} 处匹配`
                    : '未找到匹配'
                  )}
                </div>
              </div>
              <div className="relative">
                <Input
                  ref={searchInputRef}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="输入要查找的文字..."
                  className="pr-20"
                />
                {searchResults.length > 0 && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <span className="text-xs text-muted-foreground min-w-[60px] text-right">
                      {currentIndex + 1}/{searchResults.length}
                    </span>
                    <div className="flex gap-0.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handlePrevious}
                        disabled={searchResults.length === 0}
                        className="h-5 w-5 p-0"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleNext}
                        disabled={searchResults.length === 0}
                        className="h-5 w-5 p-0"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 替换输入框 */}
            {isReplaceMode && (
              <div className="space-y-2">
                <label className="text-sm font-medium">替换为</label>
                <Input
                  ref={replaceInputRef}
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="输入替换的文字..."
                />
              </div>
            )}
          </div>

          {/* 搜索范围和选项 */}
          <div className="grid grid-cols-1 gap-4">
            {/* 搜索范围 */}
            <div className="space-y-2">
              <label className="text-sm font-medium">搜索范围</label>
              <RadioGroup 
                value={searchScope} 
                onValueChange={(value: 'current' | 'all') => setSearchScope(value)}
                className="flex items-center gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="current" id="current" className="h-3 w-3" />
                  <Label htmlFor="current" className="text-sm">当前章节</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" className="h-3 w-3" />
                  <Label htmlFor="all" className="text-sm">全文</Label>
                </div>
              </RadioGroup>
            </div>

            {/* 搜索选项 */}
            <div className="space-y-2">
              <label className="text-sm font-medium">搜索选项</label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={caseSensitive}
                    onChange={(e) => setCaseSensitive(e.target.checked)}
                    className="rounded"
                  />
                  区分大小写
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wholeWord}
                    onChange={(e) => setWholeWord(e.target.checked)}
                    className="rounded"
                    disabled={useRegex}
                  />
                  全词匹配
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useRegex}
                    onChange={(e) => setUseRegex(e.target.checked)}
                    className="rounded"
                  />
                  正则表达式
                </label>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-2 pt-2 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={handlePrevious}
              disabled={searchResults.length === 0 || disabled}
              className="flex-1 min-w-[80px]"
            >
              <ArrowUp className="w-3 h-3 mr-1" />
              上一个
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleNext}
              disabled={searchResults.length === 0 || disabled}
              className="flex-1 min-w-[80px]"
            >
              <ArrowDown className="w-3 h-3 mr-1" />
              下一个
            </Button>
            {isReplaceMode && (
              <>
                <Button
                  size="sm"
                  onClick={handleReplace}
                  disabled={currentIndex === -1 || !searchText || disabled}
                  className="flex-1 min-w-[80px]"
                >
                  <Replace className="w-3 h-3 mr-1" />
                  替换
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleReplaceAll}
                  disabled={searchResults.length === 0 || !searchText || disabled}
                  className="flex-1 min-w-[80px]"
                >
                  全部替换
                </Button>
              </>
            )}
          </div>

          {/* 当前匹配项预览 */}
          {getCurrentResultInfo() && searchText && (
            <div className="bg-muted/50 p-3 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">匹配预览</div>
                <div className="text-xs text-muted-foreground">
                  {getCurrentResultInfo()?.chapterTitle}
                </div>
              </div>
              <div 
                className="text-sm bg-background p-3 rounded border leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: highlightText(getCurrentResultInfo()?.text || '', searchText)
                }}
              />
            </div>
          )}

          {/* 高级选项和帮助 */}
          {showAdvanced && (
            <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
              <div className="text-sm font-medium">正则表达式示例</div>
              <div className="text-xs space-y-1 text-muted-foreground">
                <div><code className="bg-background px-1 rounded">\\d+</code> - 匹配数字</div>
                <div><code className="bg-background px-1 rounded">[a-zA-Z]+</code> - 匹配字母</div>
                <div><code className="bg-background px-1 rounded">^第.+章</code> - 匹配章节标题</div>
                <div><code className="bg-background px-1 rounded">{'.'}{'{'}1,10{'}'}</code> - 匹配1-10个任意字符</div>
              </div>
            </div>
          )}

          {/* 快捷键提示 */}
          <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded">
            <div className="font-medium mb-1">快捷键提示：</div>
            <div className="grid grid-cols-2 gap-1">
              <div>Enter - 查找下一个</div>
              <div>Shift+Enter - 查找上一个</div>
              <div>Ctrl+R - 替换当前</div>
              <div>Tab - 切换输入框</div>
              <div>Escape - 关闭对话框</div>
              <div>Ctrl+H - 重新打开</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};