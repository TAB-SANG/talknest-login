
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

import SettingsHeader from '@/components/settings/SettingsHeader';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import SettingsTabs from '@/components/settings/SettingsTabs';
import SettingsCloudSync from '@/components/settings/SettingsCloudSync';
import { useSettingsState } from '@/components/settings/useSettingsState';
import { ImportContextType } from '@/components/settings/import/types';
import { useSettings } from '@/contexts/SettingsContext';

const Settings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { updateSettings } = useSettings();
  
  const { 
    isLoading,
    isSaving,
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
    localSettings,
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
    handleSaveSettings,
    resetToDefault,
    loadFullSettingsFromCloud
  } = useSettingsState();
  
  const [importContextType, setImportContextType] = useState<ImportContextType>('tagsContext');

  // 处理云端文件加载 - 改为全量加载模式
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      console.log('检测到云端设置文件加载请求:', state);
      handleCloudFileLoad(state);
      
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile } = state;
      console.log('处理云端设置文件加载:', cloudFile.name);
      console.log('文件内容:', cloudFile.content);
      
      const content = cloudFile.content;
      
      // 使用新的全量加载函数
      loadFullSettingsFromCloud(content);
      
      toast.success(`云端设置文件 "${cloudFile.name}" 已成功加载，请保存设置以持久化`);
    } catch (error) {
      console.error('处理云端设置文件加载失败:', error);
      toast.error('加载云端设置文件失败');
    }
  };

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

  // 准备当前设置数据 - 现在总是返回完整设置
  const currentSettings = localSettings;

  return (
    <div className="min-h-screen bg-background">
      <SettingsHeader user={user} onLogin={handleLogin} />

      <div className="max-w-screen-lg mx-auto p-4 space-y-6">
        {/* 云端同步卡片 - 修改为全量上传模式 */}
        {user && (
          <SettingsCloudSync 
            settings={currentSettings}
            onUploadSuccess={() => {
              console.log('设置上传成功');
              toast.success('设置已上传到云端');
            }}
          />
        )}

        {/* 设置选项卡 */}
        <SettingsTabs 
          tagsPrompt={tagsPrompt}
          writingPrompt={writingPrompt}
          summaryPrompt={summaryPrompt}
          outlinePrompt={outlinePrompt}
          polishPrompt={polishPrompt}
          tagsContext={tagsContext}
          writingContext={writingContext}
          summaryContext={summaryContext}
          outlineContext={outlineContext}
          polishContext={polishContext}
          settings={localSettings}
          setTagsPrompt={setTagsPrompt}
          setWritingPrompt={setWritingPrompt}
          setSummaryPrompt={setSummaryPrompt}
          setOutlinePrompt={setOutlinePrompt}
          setPolishPrompt={setPolishPrompt}
          setTagsContext={setTagsContext}
          setWritingContext={setWritingContext}
          setSummaryContext={setSummaryContext}
          setOutlineContext={setOutlineContext}
          setPolishContext={setPolishContext}
          updateField={updateField}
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
        setPolishContext={setPolishContext}
      />
    </div>
  );
};

export default Settings;
