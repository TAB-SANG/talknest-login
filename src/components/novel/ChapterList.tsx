
import React, { useState } from 'react';
import { FileText, ChevronUp, ChevronDown, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NovelChapter } from '@/contexts/AiContext';

interface ChapterListProps {
  chapters: NovelChapter[];
  onAddChapter: (title: string, content: string) => Promise<void>;
  onEditChapter: (chapterId: string) => void;
  onDeleteChapterConfirm: (chapterId: string) => void;
  onMoveChapterUp: (chapterId: string) => void;
  onMoveChapterDown: (chapterId: string) => void;
}

const ChapterList = ({
  chapters,
  onAddChapter,
  onEditChapter,
  onDeleteChapterConfirm,
  onMoveChapterUp,
  onMoveChapterDown
}: ChapterListProps) => {
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterContent, setNewChapterContent] = useState('');
  const [isNewChapterDialogOpen, setIsNewChapterDialogOpen] = useState(false);

  const handleAddChapter = async () => {
    if (!newChapterTitle.trim() || !newChapterContent.trim()) return;
    
    await onAddChapter(newChapterTitle, newChapterContent);
    setNewChapterTitle('');
    setNewChapterContent('');
    setIsNewChapterDialogOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium">章节列表</h2>
        <Dialog open={isNewChapterDialogOpen} onOpenChange={setIsNewChapterDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700">
              <FileText className="h-4 w-4" />
              新增章节
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>添加新章节</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">章节标题</label>
                <Input
                  placeholder="请输入章节标题"
                  value={newChapterTitle}
                  onChange={(e) => setNewChapterTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">章节内容</label>
                <Textarea
                  placeholder="请输入章节内容"
                  value={newChapterContent}
                  onChange={(e) => setNewChapterContent(e.target.value)}
                  rows={10}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewChapterDialogOpen(false)}>取消</Button>
              <Button onClick={handleAddChapter} className="bg-purple-600 hover:bg-purple-700">保存</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <Card className="flex-1 overflow-hidden">
        <ScrollArea className="h-full p-4">
          {chapters.length > 0 ? (
            <div className="space-y-2">
              {chapters.map((chapter, index) => (
                <div key={chapter.id} className="flex items-center border rounded-md p-3 group">
                  <FileText className="h-4 w-4 mr-2 text-gray-500" />
                  <div className="flex-1">
                    <span className="font-medium">
                      第{index + 1}章 {chapter.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => onMoveChapterUp(chapter.id)}
                      disabled={index === 0}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => onMoveChapterDown(chapter.id)}
                      disabled={index === chapters.length - 1}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEditChapter(chapter.id)}>
                          <Edit className="h-4 w-4 mr-2" />
                          编辑章节
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDeleteChapterConfirm(chapter.id)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          删除章节
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center text-gray-500">
              <FileText className="h-12 w-12 mb-4 opacity-30" />
              <p className="mb-4">暂无章节</p>
              <Button 
                onClick={() => setIsNewChapterDialogOpen(true)}
                variant="outline"
              >
                添加第一章
              </Button>
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
};

export default ChapterList;
