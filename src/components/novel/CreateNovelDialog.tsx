
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import WritingPromptDialog from './WritingPromptDialog';
import { PenLine } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-mobile';

interface CreateNovelDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateNovel: (title: string, description: string, writingPrompt?: string, tags?: {
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  }) => Promise<void>;
}

const CreateNovelDialog = ({ isOpen, onOpenChange, onCreateNovel }: CreateNovelDialogProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [promptText, setPromptText] = useState('');
  const [selectedTags, setSelectedTags] = useState<{
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  }>({
    genre: '男频',
    mainCategory: [],
    theme: [],
    character: [],
    plot: []
  });

  const [isPromptDialogOpen, setIsPromptDialogOpen] = useState(false);
  const isMobile = useMediaQuery("(max-width: 640px)");

  const handleCreateNovel = async () => {
    await onCreateNovel(title, description, promptText, selectedTags);
    setTitle('');
    setDescription('');
    setPromptText('');
    setSelectedTags({
      genre: '男频',
      mainCategory: [],
      theme: [],
      character: [],
      plot: []
    });
  };

  const handlePromptSubmit = (text: string, tags: {
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  }) => {
    setPromptText(text);
    setSelectedTags(tags);
    setIsPromptDialogOpen(false);
  };

  const renderSelectedTags = () => {
    const allTags = [
      ...selectedTags.mainCategory.map(tag => ({ type: '主分类', tag })),
      ...selectedTags.theme.map(tag => ({ type: '主题', tag })),
      ...selectedTags.character.map(tag => ({ type: '角色', tag })),
      ...selectedTags.plot.map(tag => ({ type: '情节', tag }))
    ];

    if (allTags.length === 0) return null;

    return (
      <div className="mt-2">
        <div className="text-xs text-gray-500 mb-1">{selectedTags.genre}：已选择 {allTags.length} 个标签</div>
        <div className="flex flex-wrap gap-1">
          {allTags.slice(0, 6).map((item, index) => (
            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
              {item.tag}
            </span>
          ))}
          {allTags.length > 6 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
              +{allTags.length - 6}个
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>创建新小说</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto">
            <div className="space-y-2">
              <label className="text-sm font-medium">小说标题</label>
              <Input
                placeholder="请输入标题"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">小说简介 (选填)</label>
              <Textarea
                placeholder="请输入简介"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">写作提示词 (选填)</label>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setIsPromptDialogOpen(true)}
                  className="flex items-center text-xs"
                >
                  <PenLine className="mr-1 h-3 w-3" />
                  设置写作提示词
                </Button>
              </div>
              <Textarea
                placeholder="写作提示词将帮助AI更好地理解您的创作风格和需求..."
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                rows={2}
                className="resize-none"
              />
              {renderSelectedTags()}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button onClick={handleCreateNovel} className="bg-purple-600 hover:bg-purple-700">
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <WritingPromptDialog
        isOpen={isPromptDialogOpen}
        onOpenChange={setIsPromptDialogOpen}
        promptText={promptText}
        onPromptChange={setPromptText}
        onSubmit={handlePromptSubmit}
        initialTags={selectedTags}
        variant={isMobile ? 'sheet' : 'dialog'}
      />
    </>
  );
};

export default CreateNovelDialog;
