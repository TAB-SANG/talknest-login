import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PromptSettings from './PromptSettings';
import ContextSettings from './ContextSettings';
import DeveloperSettings from './DeveloperSettings';
import { AISettings } from '@/types/settings';

interface SettingsTabsProps {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  outlinePrompt: string;
  polishPrompt: string;
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
  outlineContext: string;
  polishContext: string;
  settings: AISettings;
  setTagsPrompt: (value: string) => void;
  setWritingPrompt: (value: string) => void;
  setSummaryPrompt: (value: string) => void;
  setOutlinePrompt: (value: string) => void;
  setPolishPrompt: (value: string) => void;
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  setOutlineContext: (value: string) => void;
  setPolishContext: (value: string) => void;
  updateField: (field: keyof AISettings, value: any) => void;
  resetToDefault: (setting: string) => void;
  openImportDialog: (type: 'tagsContext' | 'writingContext' | 'summaryContext' | 'outlineContext' | 'polishContext') => void;
}

const SettingsTabs = ({
  tagsPrompt,
  writingPrompt,
  summaryPrompt,
  outlinePrompt,
  polishPrompt,
  tagsContext,
  writingContext,
  summaryContext,
  outlineContext,
  polishContext,
  settings,
  setTagsPrompt,
  setWritingPrompt,
  setSummaryPrompt,
  setOutlinePrompt,
  setPolishPrompt,
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  setOutlineContext,
  setPolishContext,
  updateField,
  resetToDefault,
  openImportDialog
}: SettingsTabsProps) => {
  return (
    <Tabs defaultValue="prompts" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="prompts">AI前缀提示词</TabsTrigger>
        <TabsTrigger value="contexts">上下文环境</TabsTrigger>
        <TabsTrigger value="developer">开发者模式</TabsTrigger>
      </TabsList>
      
      <TabsContent value="prompts">
        <PromptSettings
          tagsPrompt={tagsPrompt}
          writingPrompt={writingPrompt}
          summaryPrompt={summaryPrompt}
          outlinePrompt={outlinePrompt}
          polishPrompt={polishPrompt}
          setTagsPrompt={setTagsPrompt}
          setWritingPrompt={setWritingPrompt}
          setSummaryPrompt={setSummaryPrompt}
          setOutlinePrompt={setOutlinePrompt}
          setPolishPrompt={setPolishPrompt}
          resetToDefault={resetToDefault}
        />
      </TabsContent>
      
      <TabsContent value="contexts">
        <ContextSettings
          tagsContext={tagsContext}
          writingContext={writingContext}
          summaryContext={summaryContext}
          outlineContext={outlineContext}
          polishContext={polishContext}
          setTagsContext={setTagsContext}
          setWritingContext={setWritingContext}
          setSummaryContext={setSummaryContext}
          setOutlineContext={setOutlineContext}
          setPolishContext={setPolishContext}
          resetToDefault={resetToDefault}
          openImportDialog={openImportDialog}
        />
      </TabsContent>
      
      <TabsContent value="developer">
        <DeveloperSettings
          settings={settings}
          updateField={updateField}
          resetToDefault={resetToDefault}
        />
      </TabsContent>
    </Tabs>
  );
};

export default SettingsTabs;