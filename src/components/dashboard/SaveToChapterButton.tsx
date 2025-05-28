
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Save, Loader2 } from 'lucide-react';
import { useAi } from '@/contexts/AiContext';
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
  const [isSaving, setIsSaving] = useState(false);
  const { addChapter } = useAi();

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error('没有内容可保存');
      return;
    }

    setIsSaving(true);
    try {
      // 生成章节标题（使用内容的前50个字符或默认标题）
      const chapterTitle = content.length > 50 
        ? content.substring(0, 47) + '...' 
        : content.substring(0, 20) || '新章节';

      await addChapter(novelId, chapterTitle, content);
      toast.success(`已保存到《${novelTitle}》的新章节`);
    } catch (error) {
      console.error('保存章节失败:', error);
      toast.error('保存章节失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      onClick={handleSave}
      disabled={isSaving || !content.trim()}
      size="sm"
      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-sm"
    >
      {isSaving ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Save className="mr-2 h-4 w-4" />
      )}
      {isSaving ? '保存中...' : '保存到最新一章'}
    </Button>
  );
};

export default SaveToChapterButton;
