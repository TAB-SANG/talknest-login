
import React from 'react';
import ContextCard from './ContextCard';

interface ContextSettingsProps {
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  resetToDefault: (setting: string) => void;
  openImportDialog: (type: 'tagsContext' | 'writingContext' | 'summaryContext') => void;
}

const ContextSettings = ({
  tagsContext,
  writingContext,
  summaryContext,
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  resetToDefault,
  openImportDialog
}: ContextSettingsProps) => {
  return (
    <div className="space-y-4 mt-4">
      <ContextCard
        title="标签维度 AI 上下文环境"
        description="此上下文环境将作为标签维度 AI 的知识来源"
        value={tagsContext}
        onChange={setTagsContext}
        onReset={() => resetToDefault('tagsContext')}
        onImport={() => openImportDialog('tagsContext')}
      />

      <ContextCard
        title="写作 AI 上下文环境"
        description="此上下文环境将作为写作 AI 的知识来源"
        value={writingContext}
        onChange={setWritingContext}
        onReset={() => resetToDefault('writingContext')}
        onImport={() => openImportDialog('writingContext')}
      />

      <ContextCard
        title="摘要 AI 上下文环境"
        description="此上下文环境将作为摘要 AI 的知识来源"
        value={summaryContext}
        onChange={setSummaryContext}
        onReset={() => resetToDefault('summaryContext')}
        onImport={() => openImportDialog('summaryContext')}
      />
    </div>
  );
};

export default ContextSettings;
