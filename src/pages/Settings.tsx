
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

  // 处理云端文件加载 - 优化加载逻辑，确保内容立即显示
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
      let appliedCount = 0;
      
      // 处理单独的设置项格式，立即更新本地状态
      if (content.tagsPrompt !== undefined) {
        console.log('加载标签维度提示词:', content.tagsPrompt);
        setTagsPrompt(content.tagsPrompt);
        appliedCount++;
      }
      if (content.writingPrompt !== undefined) {
        console.log('加载写作提示词:', content.writingPrompt);
        setWritingPrompt(content.writingPrompt);
        appliedCount++;
      }
      if (content.summaryPrompt !== undefined) {
        console.log('加载摘要提示词:', content.summaryPrompt);
        setSummaryPrompt(content.summaryPrompt);
        appliedCount++;
      }
      if (content.outlinePrompt !== undefined) {
        console.log('加载大纲提示词:', content.outlinePrompt);
        setOutlinePrompt(content.outlinePrompt);
        appliedCount++;
      }
      if (content.tagsContext !== undefined) {
        console.log('加载标签维度上下文:', content.tagsContext);
        setTagsContext(content.tagsContext);
        appliedCount++;
      }
      if (content.writingContext !== undefined) {
        console.log('加载写作上下文:', content.writingContext);
        setWritingContext(content.writingContext);
        appliedCount++;
      }
      if (content.summaryContext !== undefined) {
        console.log('加载摘要上下文:', content.summaryContext);
        setSummaryContext(content.summaryContext);
        appliedCount++;
      }
      if (content.outlineContext !== undefined) {
        console.log('加载大纲上下文:', content.outlineContext);
        setOutlineContext(content.outlineContext);
        appliedCount++;
      }
      
      if (appliedCount > 0) {
        console.log(`成功加载 ${appliedCount} 项设置`);
        
        // 立即将加载的内容更新到context中
        const loadedSettings = {
          tagsPrompt: content.tagsPrompt || tagsPrompt,
          writingPrompt: content.writingPrompt || writingPrompt,
          summaryPrompt: content.summaryPrompt || summaryPrompt,
          outlinePrompt: content.outlinePrompt || outlinePrompt,
          tagsContext: content.tagsContext || tagsContext,
          writingContext: content.writingContext || writingContext,
          summaryContext: content.summaryContext || summaryContext,
          outlineContext: content.outlineContext || outlineContext,
        };
        
        // 更新context以确保数据同步
        await updateSettings(loadedSettings);
        
        toast.success(`云端设置文件 "${cloudFile.name}" 已成功加载，请保存设置以持久化`);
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
