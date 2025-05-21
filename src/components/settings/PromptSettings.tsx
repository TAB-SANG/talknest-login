
import React, { useState, useEffect } from 'react';
import PromptCard from './PromptCard';
import WritingPromptDialog from '../novel/WritingPromptDialog';
import { Button } from '@/components/ui/button';
import { PenLine } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-mobile';

interface PromptSettingsProps {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  setTagsPrompt: (value: string) => void;
  setWritingPrompt: (value: string) => void;
  setSummaryPrompt: (value: string) => void;
  setOutlinePrompt: (value: string) => void;
  resetToDefault: (setting: string) => void;
}

const PromptSettings = ({
  tagsPrompt,
  writingPrompt,
  summaryPrompt,
  outlinePrompt,
  setTagsPrompt,
  setWritingPrompt,
  setSummaryPrompt,
  setOutlinePrompt,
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
  
  const isMobile = useMediaQuery("(max-width: 640px)");

  // 当writingPrompt变化时解析内容并初始化标签状态
  useEffect(() => {
    // 这里简单实现，实际可能需要更复杂的解析逻辑
    // 现在仅处理已有数据的显示
  }, [writingPrompt]);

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

  // 渲染所选标签的预览
  const renderSelectedTags = () => {
    const allTags = [
      ...selectedTags.mainCategory.map(tag => ({ type: '主分类', tag })),
      ...selectedTags.theme.map(tag => ({ type: '主题', tag })),
      ...selectedTags.character.map(tag => ({ type: '角色', tag })),
      ...selectedTags.plot.map(tag => ({ type: '情节', tag }))
    ];

    if (allTags.length === 0) return null;

    return (
      <div className="mt-2 mb-4">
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
    <div className="space-y-4 mt-4">
      <PromptCard
        title="标签维度 AI 提示词"
        description="此提示词用于指导 AI 生成标签维度，这些标签将用于写作提示"
        value={tagsPrompt}
        onChange={setTagsPrompt}
        onReset={() => resetToDefault('tagsPrompt')}
      />

      <div className="relative">
        <div className="flex flex-col">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPromptDialogOpen(true)}
            className="mb-2 self-end flex items-center text-xs"
          >
            <PenLine className="mr-1 h-3 w-3" />
            设置写作提示词
          </Button>
          
          {renderSelectedTags()}
          
          <PromptCard
            title="写作 AI 提示词"
            description="此提示词用于指导 AI 根据最新章节和摘要生成小说内容"
            value={writingPrompt}
            onChange={setWritingPrompt}
            onReset={() => resetToDefault('writingPrompt')}
          />
        </div>
      </div>

      <PromptCard
        title="摘要 AI 提示词"
        description="此提示词用于指导 AI 根据小说内容生成摘要"
        value={summaryPrompt}
        onChange={setSummaryPrompt}
        onReset={() => resetToDefault('summaryPrompt')}
      />
      
      <PromptCard
        title="大纲 AI 提示词"
        description="此提示词用于指导 AI 根据上传的规则生成小说大纲"
        value={outlinePrompt}
        onChange={setOutlinePrompt}
        onReset={() => resetToDefault('outlinePrompt')}
      />

      <WritingPromptDialog
        isOpen={isPromptDialogOpen}
        onOpenChange={setIsPromptDialogOpen}
        promptText={writingPrompt}
        onPromptChange={setWritingPrompt}
        onSubmit={handlePromptSubmit}
        initialTags={selectedTags}
        variant={isMobile ? 'sheet' : 'dialog'}
      />
    </div>
  );
};

export default PromptSettings;
