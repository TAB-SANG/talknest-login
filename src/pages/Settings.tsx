
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

import SettingsHeader from '@/components/settings/SettingsHeader';
import PromptSettings from '@/components/settings/PromptSettings';
import ContextSettings from '@/components/settings/ContextSettings';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import { useSettingsState } from '@/components/settings/useSettingsState';

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    isLoading,
    isSaving,
    tagsPrompt,
    writingPrompt,
    summaryPrompt,
    tagsContext,
    writingContext,
    summaryContext,
    setTagsPrompt,
    setWritingPrompt,
    setSummaryPrompt,
    setTagsContext,
    setWritingContext,
    setSummaryContext,
    handleSaveSettings,
    resetToDefault
  } = useSettingsState();

  const handleLogin = () => {
    navigate('/login');
  };

  const openImportDialog = (type: 'tagsContext' | 'writingContext' | 'summaryContext') => {
    // Handle opening the import dialog through ImportPanel
    const importPanelElement = document.getElementById('import-panel-trigger');
    if (importPanelElement) {
      importPanelElement.click();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SettingsHeader user={user} onLogin={handleLogin} />

      <div className="max-w-screen-lg mx-auto p-4">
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
              setTagsPrompt={setTagsPrompt}
              setWritingPrompt={setWritingPrompt}
              setSummaryPrompt={setSummaryPrompt}
              resetToDefault={resetToDefault}
            />
          </TabsContent>
          
          <TabsContent value="context">
            <ContextSettings 
              tagsContext={tagsContext}
              writingContext={writingContext}
              summaryContext={summaryContext}
              setTagsContext={setTagsContext}
              setWritingContext={setWritingContext}
              setSummaryContext={setSummaryContext}
              resetToDefault={resetToDefault}
              openImportDialog={openImportDialog}
            />
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end mt-6">
          <SaveButton 
            onSave={handleSaveSettings}
            isSaving={isSaving}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Hidden trigger for the import panel */}
      <span id="import-panel-trigger" className="hidden" />
      
      <ImportPanel
        setTagsContext={setTagsContext}
        setWritingContext={setWritingContext}
        setSummaryContext={setSummaryContext}
      />
    </div>
  );
};

export default Settings;
