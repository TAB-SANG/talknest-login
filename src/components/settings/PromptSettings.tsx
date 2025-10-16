
import React from 'react';
import PromptCard from './PromptCard';

interface PromptSettingsProps {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  polishPrompt: string;
  setTagsPrompt: (value: string) => void;
  setWritingPrompt: (value: string) => void;
  setSummaryPrompt: (value: string) => void;
  setOutlinePrompt: (value: string) => void;
  setPolishPrompt: (value: string) => void;
  resetToDefault: (setting: string) => void;
}

const PromptSettings = ({
  tagsPrompt,
  writingPrompt,
  summaryPrompt,
  outlinePrompt,
  polishPrompt,
  setTagsPrompt,
  setWritingPrompt,
  setSummaryPrompt,
  setOutlinePrompt,
  setPolishPrompt,
  resetToDefault
}: PromptSettingsProps) => {
  return (
    <div className="space-y-4 mt-4">
      <PromptCard
        title="标签维度 AI 提示词"
        description="此提示词用于指导 AI 生成标签维度，这些标签将用于写作提示"
        value={tagsPrompt}
        onChange={setTagsPrompt}
        onReset={() => resetToDefault('tagsPrompt')}
      />

      <PromptCard
        title="写作 AI 提示词"
        description="此提示词用于指导 AI 根据最新章节和摘要生成小说内容"
        value={writingPrompt}
        onChange={setWritingPrompt}
        onReset={() => resetToDefault('writingPrompt')}
      />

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
      
      <PromptCard
        title="润色 AI 提示词"
        description="此提示词用于指导 AI 对文本进行润色和优化"
        value={polishPrompt}
        onChange={setPolishPrompt}
        onReset={() => resetToDefault('polishPrompt')}
      />
    </div>
  );
};

export default PromptSettings;
