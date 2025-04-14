
import React, { useState } from 'react';
import PromptCard from './PromptCard';
import WritingPromptDialog from '../novel/WritingPromptDialog';
import { Button } from '@/components/ui/button';
import { PenLine } from 'lucide-react';

interface PromptSettingsProps {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  setTagsPrompt: (value: string) => void;
  setWritingPrompt: (value: string) => void;
  setSummaryPrompt: (value: string) => void;
  resetToDefault: (setting: string) => void;
}

const PromptSettings = ({
  tagsPrompt,
  writingPrompt,
  summaryPrompt,
  setTagsPrompt,
  setWritingPrompt,
  setSummaryPrompt,
  resetToDefault
}: PromptSettingsProps) => {
  const [isPromptDialogOpen, setIsPromptDialogOpen] = useState(false);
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

  // 处理提示词设置对话框提交
  const handlePromptSubmit = (text: string, tags: {
    genre: string;
    mainCategory: string[];
    theme: string[];
    character: string[];
    plot: string[];
  }) => {
    setWritingPrompt(text);
    setSelectedTags(tags);
    setIsPromptDialogOpen(false);
  };

  return (
    <div className="space-y-4 mt-4">
      <PromptCard
        title="标签维度 AI 提示词"
        description="此提示词用于指导 AI 生成标签维度，这些标签将用于写作提示"
        value={tagsPrompt}
        onChange={setTagsPrompt}
        onReset={() => resetToDefault('tagsPrompt')}
      />

      <div className="relative">
        <PromptCard
          title="写作 AI 提示词"
          description="此提示词用于指导 AI 根据最新章节和摘要生成小说内容"
          value={writingPrompt}
          onChange={setWritingPrompt}
          onReset={() => resetToDefault('writingPrompt')}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsPromptDialogOpen(true)}
          className="absolute top-4 right-4 flex items-center text-xs"
        >
          <PenLine className="mr-1 h-3 w-3" />
          设置写作提示词
        </Button>
      </div>

      <PromptCard
        title="摘要 AI 提示词"
        description="此提示词用于指导 AI 根据小说内容生成摘要"
        value={summaryPrompt}
        onChange={setSummaryPrompt}
        onReset={() => resetToDefault('summaryPrompt')}
      />

      <WritingPromptDialog
        isOpen={isPromptDialogOpen}
        onOpenChange={setIsPromptDialogOpen}
        promptText={writingPrompt}
        onPromptChange={setWritingPrompt}
        onSubmit={handlePromptSubmit}
        initialTags={selectedTags}
      />
    </div>
  );
};

export default PromptSettings;
