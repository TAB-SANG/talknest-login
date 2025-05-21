
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PromptSettings from '@/components/settings/PromptSettings';
import ContextSettings from '@/components/settings/ContextSettings';

interface SettingsTabsProps {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  outlineContext: string;
  setTagsPrompt: (value: string) => void;
  setWritingPrompt: (value: string) => void;
  setSummaryPrompt: (value: string) => void;
  setOutlinePrompt: (value: string) => void;
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  setOutlineContext: (value: string) => void;
  resetToDefault: (setting: string) => void;
  openImportDialog: (type: 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext') => void;
}

const SettingsTabs = ({
  tagsPrompt,
  writingPrompt,
  summaryPrompt,
  outlinePrompt,
  tagsContext,
  writingContext,
  summaryContext,
  outlineContext,
  setTagsPrompt,
  setWritingPrompt,
  setSummaryPrompt,
  setOutlinePrompt,
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  setOutlineContext,
  resetToDefault,
  openImportDialog
}: SettingsTabsProps) => {
  return (
    <Tabs defaultValue="prompt" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="prompt">AI前缀提示词</TabsTrigger>
        <TabsTrigger value="context">上下文环境</TabsTrigger>
      </TabsList>
      
      <TabsContent value="prompt">
        <PromptSettings 
          tagsPrompt={tagsPrompt}
          writingPrompt={writingPrompt}
          summaryPrompt={summaryPrompt}
          outlinePrompt={outlinePrompt}
          setTagsPrompt={setTagsPrompt}
          setWritingPrompt={setWritingPrompt}
          setSummaryPrompt={setSummaryPrompt}
          setOutlinePrompt={setOutlinePrompt}
          resetToDefault={resetToDefault}
        />
      </TabsContent>
      
      <TabsContent value="context">
        <ContextSettings 
          tagsContext={tagsContext}
          writingContext={writingContext}
          summaryContext={summaryContext}
          outlineContext={outlineContext}
          setTagsContext={setTagsContext}
          setWritingContext={setWritingContext}
          setSummaryContext={setSummaryContext}
          setOutlineContext={setOutlineContext}
          resetToDefault={resetToDefault}
          openImportDialog={openImportDialog}
        />
      </TabsContent>
    </Tabs>
  );
};

export default SettingsTabs;
