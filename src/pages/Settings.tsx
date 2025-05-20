
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

import SettingsHeader from '@/components/settings/SettingsHeader';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import SettingsTabs from '@/components/settings/SettingsTabs';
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
  const [importContextType, setImportContextType] = useState<'tagsContext' | 'writingContext' | 'summaryContext'>('tagsContext');

  const handleLogin = () => {
    navigate('/login');
  };

  const openImportDialog = (type: 'tagsContext' | 'writingContext' | 'summaryContext') => {
    setImportContextType(type);
    // 触发导入面板打开
    const importPanelElement = document.getElementById('import-panel-trigger');
    if (importPanelElement) {
      importPanelElement.click();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SettingsHeader user={user} onLogin={handleLogin} />

      <div className="max-w-screen-lg mx-auto p-4">
        <SettingsTabs 
          tagsPrompt={tagsPrompt}
          writingPrompt={writingPrompt}
          summaryPrompt={summaryPrompt}
          tagsContext={tagsContext}
          writingContext={writingContext}
          summaryContext={summaryContext}
          setTagsPrompt={setTagsPrompt}
          setWritingPrompt={setWritingPrompt}
          setSummaryPrompt={setSummaryPrompt}
          setTagsContext={setTagsContext}
          setWritingContext={setWritingContext}
          setSummaryContext={setSummaryContext}
          resetToDefault={resetToDefault}
          openImportDialog={openImportDialog}
        />
        
        <div className="flex justify-end mt-6">
          <SaveButton 
            onSave={handleSaveSettings}
            isSaving={isSaving}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* 隐藏的导入面板触发器 */}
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
