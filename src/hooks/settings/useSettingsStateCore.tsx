
import { useState, useEffect } from 'react';
import { AISettings } from '@/types/settings';
import { useSettings } from '@/contexts/SettingsContext';
import { toast } from 'sonner';

/**
 * Core hook for managing settings state
 */
export function useSettingsStateCore() {
  const { 
    settings, 
    updateSettings, 
    isLoading, 
    isSaving, 
    saveSettings, 
    getSettings 
  } = useSettings();
  
  // Local state for all settings
  const [localSettings, setLocalSettings] = useState<AISettings>({
    tagsPrompt: '',
    writingPrompt: '',
    summaryPrompt: '',
    outlinePrompt: '',
    tagsContext: '',
    writingContext: '',
    summaryContext: '',
    outlineContext: '',
  });

  // 强制同步函数 - 确保本地状态与context状态完全一致
  const syncLocalStateWithSettings = (settingsData: AISettings) => {
    console.log('同步本地状态与设置数据:', settingsData);
    setLocalSettings({
      tagsPrompt: settingsData.tagsPrompt || '',
      writingPrompt: settingsData.writingPrompt || '',
      summaryPrompt: settingsData.summaryPrompt || '',
      outlinePrompt: settingsData.outlinePrompt || '',
      tagsContext: settingsData.tagsContext || '',
      writingContext: settingsData.writingContext || '',
      summaryContext: settingsData.summaryContext || '',
      outlineContext: settingsData.outlineContext || '',
    });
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

  // Update local state when settings change
  useEffect(() => {
    if (settings) {
      console.log('检测到settings变化，同步本地状态:', settings);
      syncLocalStateWithSettings(settings);
    }
  }, [settings]);

  // 更新单个设置字段
  const updateField = (field: keyof AISettings, value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return {
    localSettings,
    isLoading,
    isSaving,
    updateField,
    syncLocalStateWithSettings,
    updateSettings,
    saveSettings,
  };
}
