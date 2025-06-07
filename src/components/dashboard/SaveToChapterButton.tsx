
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNovel } from '@/contexts/NovelContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface SaveToChapterButtonProps {
  content: string;
  novelId: string;
  novelTitle: string;
}

const SaveToChapterButton: React.FC<SaveToChapterButtonProps> = ({
  content,
  novelId,
  novelTitle
}) => {
  const navigate = useNavigate();
  const { addChapter } = useNovel();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterContent, setChapterContent] = useState(content);

  const handleSaveToChapter = async () => {
    if (!chapterTitle.trim()) {
      toast.error('请输入章节标题');
      return;
    }

    if (!chapterContent.trim()) {
      toast.error('章节内容不能为空');
      return;
    }

    try {
      await addChapter(novelId, chapterTitle, chapterContent);
      toast.success('章节保存成功');
      setIsDialogOpen(false);
      setChapterTitle('');
      setChapterContent('');
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败');
    }
  };

  const handlePolish = () => {
    // 修复：使用正确的路由路径 /polish 而不是 /polish-chat
    const encodedContent = encodeURIComponent(content);
    navigate(`/polish?content=${encodedContent}`);
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsDialogOpen(true)}
          className="flex items-center gap-1"
        >
          <Save className="h-3 w-3" />
          保存为章节
        </Button>
        
        <Button
          size="sm"
          variant="outline"
          onClick={handlePolish}
          className="flex items-center gap-1 text-purple-600 border-purple-200 hover:bg-purple-50"
        >
          <Sparkles className="h-3 w-3" />
          AI润色
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>保存到《{novelTitle}》</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">章节标题</label>
              <Input
                placeholder="请输入章节标题"
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">章节内容</label>
              <Textarea
                value={chapterContent}
                onChange={(e) => setChapterContent(e.target.value)}
                rows={12}
                className="resize-none"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
            >
              取消
            </Button>
            <Button
              onClick={handleSaveToChapter}
              className="bg-purple-600 hover:bg-purple-700"
            >
              保存章节
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SaveToChapterButton;
