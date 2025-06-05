
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

import SettingsHeader from '@/components/settings/SettingsHeader';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import SettingsTabs from '@/components/settings/SettingsTabs';
import SettingsCloudSync from '@/components/settings/SettingsCloudSync';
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
      // 使用数据属性传递目标类型
      importPanelElement.setAttribute('data-target', type);
      importPanelElement.click();
    }
  };

  // 准备当前设置数据
  const currentSettings = {
    tagsPrompt,
    writingPrompt,
    summaryPrompt,
    outlinePrompt,
    tagsContext,
    writingContext,
    summaryContext,
    outlineContext,
  };

  return (
    <div className="min-h-screen bg-background">
      <SettingsHeader user={user} onLogin={handleLogin} />

      <div className="max-w-screen-lg mx-auto p-4 space-y-6">
        {/* 云端同步卡片 */}
        {user && (
          <SettingsCloudSync 
            settings={currentSettings}
            onUploadSuccess={() => {
              console.log('设置上传成功');
            }}
          />
        )}

        {/* 设置选项卡 */}
        <SettingsTabs 
          tagsPrompt={tagsPrompt}
          writingPrompt={writingPrompt}
          summaryPrompt={summaryPrompt}
          outlinePrompt={outlinePrompt}
          tagsContext={tagsContext}
          writingContext={writingContext}
          summaryContext={summaryContext}
          outlineContext={outlineContext}
          setTagsPrompt={setTagsPrompt}
          setWritingPrompt={setWritingPrompt}
          setSummaryPrompt={setSummaryPrompt}
          setOutlinePrompt={setOutlinePrompt}
          setTagsContext={setTagsContext}
          setWritingContext={setWritingContext}
          setSummaryContext={setSummaryContext}
          setOutlineContext={setOutlineContext}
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
        setOutlineContext={setOutlineContext}
      />
    </div>
  );
};

export default Settings;
