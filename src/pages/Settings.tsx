
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

import SettingsHeader from '@/components/settings/SettingsHeader';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import SettingsTabs from '@/components/settings/SettingsTabs';
import { useSettingsState } from '@/components/settings/useSettingsState';
import { ImportContextType } from '@/components/settings/import/types';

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
  const [importContextType, setImportContextType] = useState<ImportContextType>('tagsContext');

  const handleLogin = () => {
    navigate('/login');
  };

  const openImportDialog = (type: ImportContextType) => {
    setImportContextType(type);
    // 触发导入面板打开，并传入目标上下文类型
    const importPanelElement = document.getElementById('import-panel-trigger');
    if (importPanelElement) {
      // 使用自定义事件传递目标类型
      const event = new CustomEvent('click', {
        detail: { target: type }
      });
      importPanelElement.dispatchEvent(event);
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
