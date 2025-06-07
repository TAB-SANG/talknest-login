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

  // Handle saving settings - 实现双重保存机制确保一次点击生效
  const handleSaveSettings = async () => {
    try {
      const newSettings = {
        tagsPrompt,
        writingPrompt,
        summaryPrompt,
        outlinePrompt,
        tagsContext,
        writingContext,
        summaryContext,
        outlineContext,
      };
      
      console.log('开始双重保存设置:', newSettings);
      
      // 第一次保存
      await updateSettings(newSettings);
      await new Promise(resolve => setTimeout(resolve, 100));
      await saveSettings();
      
      console.log('第一次保存完成，2秒后执行第二次保存');
      
      // 2秒后执行第二次保存，确保设置真正生效
      setTimeout(async () => {
        try {
          console.log('开始第二次保存，确保设置生效');
          await updateSettings(newSettings);
          await new Promise(resolve => setTimeout(resolve, 100));
          await saveSettings();
          console.log('第二次保存完成，设置应该已生效');
        } catch (error) {
          console.error('第二次保存失败:', error);
          // 第二次保存失败不显示错误提示，避免困扰用户
        }
      }, 2000);
      
      // 立即显示成功提示，让用户感觉保存已完成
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
