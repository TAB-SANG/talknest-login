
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

  // 处理云端文件加载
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
      
      // 处理不同的设置文件格式
      if (content.selectedCount && content.settings) {
        // 选中的设置格式
        console.log('检测到选中设置格式，包含设置数量:', content.selectedCount);
        
        // 遍历所有选中的设置并应用
        for (const [settingKey, settingData] of Object.entries(content.settings)) {
          const data = settingData as any;
          console.log('应用设置:', settingKey, data);
          
          // 根据设置类型应用相应的数据
          if (data.tagsPrompt !== undefined) setTagsPrompt(data.tagsPrompt);
          if (data.writingPrompt !== undefined) setWritingPrompt(data.writingPrompt);
          if (data.summaryPrompt !== undefined) setSummaryPrompt(data.summaryPrompt);
          if (data.outlinePrompt !== undefined) setOutlinePrompt(data.outlinePrompt);
          if (data.tagsContext !== undefined) setTagsContext(data.tagsContext);
          if (data.writingContext !== undefined) setWritingContext(data.writingContext);
          if (data.summaryContext !== undefined) setSummaryContext(data.summaryContext);
          if (data.outlineContext !== undefined) setOutlineContext(data.outlineContext);
        }
        
        toast.success(`成功加载 ${content.selectedCount} 项设置`);
      } else if (content.tagsPrompt !== undefined || content.writingPrompt !== undefined || 
                 content.summaryPrompt !== undefined || content.outlinePrompt !== undefined ||
                 content.tagsContext !== undefined || content.writingContext !== undefined ||
                 content.summaryContext !== undefined || content.outlineContext !== undefined) {
        // 直接的设置数据格式
        console.log('检测到直接设置数据格式');
        
        if (content.tagsPrompt !== undefined) setTagsPrompt(content.tagsPrompt);
        if (content.writingPrompt !== undefined) setWritingPrompt(content.writingPrompt);
        if (content.summaryPrompt !== undefined) setSummaryPrompt(content.summaryPrompt);
        if (content.outlinePrompt !== undefined) setOutlinePrompt(content.outlinePrompt);
        if (content.tagsContext !== undefined) setTagsContext(content.tagsContext);
        if (content.writingContext !== undefined) setWritingContext(content.writingContext);
        if (content.summaryContext !== undefined) setSummaryContext(content.summaryContext);
        if (content.outlineContext !== undefined) setOutlineContext(content.outlineContext);
        
        toast.success(`云端设置文件 "${cloudFile.name}" 已成功加载`);
      } else {
        console.warn('未识别的云端设置文件格式:', content);
        toast.error('云端设置文件格式不正确或不支持');
      }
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
