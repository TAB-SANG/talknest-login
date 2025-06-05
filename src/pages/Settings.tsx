
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

import SettingsHeader from '@/components/settings/SettingsHeader';
import SaveButton from '@/components/settings/SaveButton';
import ImportPanel from '@/components/settings/ImportPanel';
import SettingsTabs from '@/components/settings/SettingsTabs';
import SettingsCloudSync from '@/components/settings/SettingsCloudSync';
import { useSettingsState } from '@/components/settings/useSettingsState';
import { ImportContextType } from '@/components/settings/import/types';
import { toast } from 'sonner';

const Settings = () => {
  const navigate = useNavigate();
  const location = useLocation();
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

  // 处理从云端文件管理器传递的数据
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFileData && state?.cloudFileName) {
      console.log('设置页面接收到云端文件数据:', {
        fileName: state.cloudFileName,
        fileId: state.cloudFileId,
        subtype: state.cloudFileSubtype,
        dataKeys: Object.keys(state.cloudFileData)
      });

      try {
        const cloudData = state.cloudFileData;
        
        // 根据子类型或者数据结构来加载设置
        if (state.cloudFileSubtype === 'selected' || cloudData.tagsPrompt !== undefined) {
          // 这是完整的设置文件
          if (cloudData.tagsPrompt !== undefined) setTagsPrompt(cloudData.tagsPrompt);
          if (cloudData.writingPrompt !== undefined) setWritingPrompt(cloudData.writingPrompt);
          if (cloudData.summaryPrompt !== undefined) setSummaryPrompt(cloudData.summaryPrompt);
          if (cloudData.outlinePrompt !== undefined) setOutlinePrompt(cloudData.outlinePrompt);
          if (cloudData.tagsContext !== undefined) setTagsContext(cloudData.tagsContext);
          if (cloudData.writingContext !== undefined) setWritingContext(cloudData.writingContext);
          if (cloudData.summaryContext !== undefined) setSummaryContext(cloudData.summaryContext);
          if (cloudData.outlineContext !== undefined) setOutlineContext(cloudData.outlineContext);
          
          toast.success(`已从云端加载设置文件: ${state.cloudFileName}`);
        } else {
          // 这可能是部分设置或者其他格式的数据
          console.log('未识别的设置文件格式，数据内容:', cloudData);
          toast.warning(`设置文件格式未识别: ${state.cloudFileName}`);
        }
      } catch (error) {
        console.error('加载云端设置文件失败:', error);
        toast.error('加载云端设置文件失败');
      }

      // 清除导航状态以避免重复处理
      window.history.replaceState({}, document.title);
    }
  }, [location.state, setTagsPrompt, setWritingPrompt, setSummaryPrompt, setOutlinePrompt, 
      setTagsContext, setWritingContext, setSummaryContext, setOutlineContext]);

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
