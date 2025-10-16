
import React from 'react';
import ContextCard from './ContextCard';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';

interface ContextSettingsProps {
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  outlineContext: string;
  polishContext: string;
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  setOutlineContext: (value: string) => void;
  setPolishContext: (value: string) => void;
  resetToDefault: (setting: string) => void;
  openImportDialog: (type: 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext' | 'polishContext') => void;
}

const ContextSettings = ({
  tagsContext,
  writingContext,
  summaryContext,
  outlineContext,
  polishContext,
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  setOutlineContext,
  setPolishContext,
  resetToDefault,
  openImportDialog
}: ContextSettingsProps) => {
  const { isLoadingKnowledgeBase, loadKnowledgeBase } = useSettings();

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-muted-foreground">
          标签维度上下文环境已自动包含知识库内容
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={loadKnowledgeBase}
          disabled={isLoadingKnowledgeBase}
        >
          {isLoadingKnowledgeBase ? (
            <>
              <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
              加载中...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-3 w-3" />
              刷新知识库
            </>
          )}
        </Button>
      </div>
      
      <ContextCard
        title="标签维度 AI 上下文环境"
        description="此上下文环境包含知识库内容，将作为标签维度 AI 的知识来源"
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
      
      <ContextCard
        title="大纲 AI 上下文环境"
        description="此上下文环境将作为大纲 AI 的知识来源"
        value={outlineContext}
        onChange={setOutlineContext}
        onReset={() => resetToDefault('outlineContext')}
        onImport={() => openImportDialog('outlineContext')}
      />
      
      <ContextCard
        title="润色 AI 上下文环境"
        description="此上下文环境将作为润色 AI 的知识来源"
        value={polishContext}
        onChange={setPolishContext}
        onReset={() => resetToDefault('polishContext')}
        onImport={() => openImportDialog('polishContext')}
      />
    </div>
  );
};

export default ContextSettings;
