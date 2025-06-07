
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
  
  // Load settings on mount
  useEffect(() => {
    const loadLatestSettings = async () => {
      try {
        const latestSettings = await getSettings();
        setTagsPrompt(latestSettings.tagsPrompt || '');
        setWritingPrompt(latestSettings.writingPrompt || '');
        setSummaryPrompt(latestSettings.summaryPrompt || '');
        setOutlinePrompt(latestSettings.outlinePrompt || '');
        setTagsContext(latestSettings.tagsContext || '');
        setWritingContext(latestSettings.writingContext || '');
        setSummaryContext(latestSettings.summaryContext || '');
        setOutlineContext(latestSettings.outlineContext || '');
      } catch (error) {
        console.error('加载设置失败:', error);
        toast.error('加载设置失败');
      }
    };

    loadLatestSettings();
  }, [getSettings]);

  // Update local state when settings change
  useEffect(() => {
    if (settings) {
      setTagsPrompt(settings.tagsPrompt || '');
      setWritingPrompt(settings.writingPrompt || '');
      setSummaryPrompt(settings.summaryPrompt || '');
      setOutlinePrompt(settings.outlinePrompt || '');
      setTagsContext(settings.tagsContext || '');
      setWritingContext(settings.writingContext || '');
      setSummaryContext(settings.summaryContext || '');
      setOutlineContext(settings.outlineContext || '');
    }
  }, [settings]);

  // 创建包装函数，确保状态立即更新
  const handleSetTagsPrompt = (value: string) => {
    setTagsPrompt(value);
  };

  const handleSetWritingPrompt = (value: string) => {
    setWritingPrompt(value);
  };

  const handleSetSummaryPrompt = (value: string) => {
    setSummaryPrompt(value);
  };

  const handleSetOutlinePrompt = (value: string) => {
    setOutlinePrompt(value);
  };

  const handleSetTagsContext = (value: string) => {
    setTagsContext(value);
  };

  const handleSetWritingContext = (value: string) => {
    setWritingContext(value);
  };

  const handleSetSummaryContext = (value: string) => {
    setSummaryContext(value);
  };

  const handleSetOutlineContext = (value: string) => {
    setOutlineContext(value);
  };

  // Handle saving settings - 修复根本问题，直接使用当前本地状态值
  const handleSaveSettings = async () => {
    try {
      // 直接使用当前本地状态构建设置对象，不依赖Context同步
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
      
      // 一次性更新和保存，使用当前最新值
      await updateSettings(currentSettings);
      
      // 稍微延迟确保状态更新完成
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // 执行保存操作
      await saveSettings();
      
      console.log('设置保存完成');
      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // Reset setting to default
  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        setTagsPrompt('你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。');
        break;
      case 'writingPrompt':
        setWritingPrompt('你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。');
        break;
      case 'summaryPrompt':
        setSummaryPrompt('你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。');
        break;
      case 'outlinePrompt':
        setOutlinePrompt('你是一个小说大纲专家。请根据上传的规则生成一个详细的小说大纲，包括章节安排、主要事件和角色发展。请确保大纲符合所有规则要求。');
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
    setTagsPrompt: handleSetTagsPrompt,
    setWritingPrompt: handleSetWritingPrompt,
    setSummaryPrompt: handleSetSummaryPrompt,
    setOutlinePrompt: handleSetOutlinePrompt,
    setTagsContext: handleSetTagsContext,
    setWritingContext: handleSetWritingContext,
    setSummaryContext: handleSetSummaryContext,
    setOutlineContext: handleSetOutlineContext,
    handleSaveSettings,
    resetToDefault
  };
}
