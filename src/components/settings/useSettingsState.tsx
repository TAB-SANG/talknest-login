
import { useState, useEffect } from 'react';
import { AISettings } from '@/types/settings';
import { useSettings } from '@/contexts/SettingsContext';
import { toast } from 'sonner';

/**
 * Hook to manage settings state in the Settings page
 * @returns Settings state and functions
 */
export function useSettingsState() {
  const { 
    settings, 
    updateSettings, 
    isLoading, 
    isSaving, 
    saveSettings, 
    getSettings 
  } = useSettings();
  
  // Local state
  const [tagsPrompt, setTagsPrompt] = useState('');
  const [writingPrompt, setWritingPrompt] = useState('');
  const [summaryPrompt, setSummaryPrompt] = useState('');
  const [outlinePrompt, setOutlinePrompt] = useState('');
  
  const [tagsContext, setTagsContext] = useState('');
  const [writingContext, setWritingContext] = useState('');
  const [summaryContext, setSummaryContext] = useState('');
  const [outlineContext, setOutlineContext] = useState('');

  // 强制同步函数 - 确保本地状态与context状态完全一致
  const syncLocalStateWithSettings = (settingsData: AISettings) => {
    console.log('同步本地状态与设置数据:', settingsData);
    setTagsPrompt(settingsData.tagsPrompt || '');
    setWritingPrompt(settingsData.writingPrompt || '');
    setSummaryPrompt(settingsData.summaryPrompt || '');
    setOutlinePrompt(settingsData.outlinePrompt || '');
    setTagsContext(settingsData.tagsContext || '');
    setWritingContext(settingsData.writingContext || '');
    setSummaryContext(settingsData.summaryContext || '');
    setOutlineContext(settingsData.outlineContext || '');
  };
  
  // Load settings on mount
  useEffect(() => {
    const loadLatestSettings = async () => {
      try {
        const latestSettings = await getSettings();
        syncLocalStateWithSettings(latestSettings);
      } catch (error) {
        console.error('加载设置失败:', error);
        toast.error('加载设置失败');
      }
    };

    loadLatestSettings();
  }, [getSettings]);

  // Update local state when settings change - 关键修复点
  useEffect(() => {
    if (settings) {
      console.log('检测到settings变化，同步本地状态:', settings);
      syncLocalStateWithSettings(settings);
    }
  }, [settings]);

  // 优化保存设置逻辑 - 确保立即同步状态并强制更新UI
  const handleSaveSettings = async () => {
    try {
      // 合成当前可见本地所有 state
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
      console.log('保存当前设置值:', currentSettings);

      // 立即更新context状态
      await updateSettings(currentSettings);

      // 保存到数据库
      await saveSettings();

      // 立即强制同步本地状态，确保页面显示最新内容
      syncLocalStateWithSettings(currentSettings);

      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // 新增：全量加载云端设置的函数
  const loadFullSettingsFromCloud = (cloudSettings: Partial<AISettings>) => {
    console.log('从云端加载全量设置:', cloudSettings);
    
    // 获取当前完整设置作为基础
    const currentFullSettings = {
      tagsPrompt,
      writingPrompt,
      summaryPrompt,
      outlinePrompt,
      tagsContext,
      writingContext,
      summaryContext,
      outlineContext,
    };
    
    // 只更新云端提供的字段，保持其他字段不变
    const mergedSettings = {
      ...currentFullSettings,
      ...cloudSettings
    };
    
    // 立即更新本地状态
    syncLocalStateWithSettings(mergedSettings);
    
    // 同时更新context
    updateSettings(mergedSettings);
    
    console.log('云端设置加载完成，合并后的设置:', mergedSettings);
  };

  // Reset setting to default
  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        const defaultTagsPrompt = '你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。';
        setTagsPrompt(defaultTagsPrompt);
        break;
      case 'writingPrompt':
        const defaultWritingPrompt = '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。';
        setWritingPrompt(defaultWritingPrompt);
        break;
      case 'summaryPrompt':
        const defaultSummaryPrompt = '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。';
        setSummaryPrompt(defaultSummaryPrompt);
        break;
      case 'outlinePrompt':
        const defaultOutlinePrompt = '你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。';
        setOutlinePrompt(defaultOutlinePrompt);
        break;
      case 'tagsContext':
        setTagsContext('');
        break;
      case 'writingContext':
        setWritingContext('');
        break;
      case 'summaryContext':
        setSummaryContext('');
        break;
      case 'outlineContext':
        setOutlineContext('');
        break;
      default:
        break;
    }
  };

  return {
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
    resetToDefault,
    loadFullSettingsFromCloud
  };
}
