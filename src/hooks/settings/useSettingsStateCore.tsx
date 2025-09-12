
import { useState, useEffect, useRef } from 'react';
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
  
  // 添加状态追踪标志，用于区分用户更新和系统同步
  const isUserUpdatingRef = useRef(false);
  const isSavingRef = useRef(false);
  
  // Local state for all settings
  const [localSettings, setLocalSettings] = useState<AISettings>({
    tagsPrompt: '',
    writingPrompt: '',
    summaryPrompt: '',
    outlinePrompt: '',
    polishPrompt: '',
    tagsContext: '',
    writingContext: '',
    summaryContext: '',
    outlineContext: '',
    polishContext: '',
    isDeveloperMode: false,
    isDebugMode: false,
    systemPrompts: {
      writing: '',
      summary: '',
      outline: '',
      tags: '',
      polish: ''
    }
  });

  // 强制同步函数 - 只在明确需要时调用（如从云端加载）
  const syncLocalStateWithSettings = (settingsData: AISettings) => {
    console.log('强制同步本地状态:', settingsData);
    
    // 设置标志防止用户更新时的冲突
    isUserUpdatingRef.current = false;
    
    const newLocalSettings = {
      tagsPrompt: settingsData.tagsPrompt || '',
      writingPrompt: settingsData.writingPrompt || '',
      summaryPrompt: settingsData.summaryPrompt || '',
      outlinePrompt: settingsData.outlinePrompt || '',
      polishPrompt: settingsData.polishPrompt || '',
      tagsContext: settingsData.tagsContext || '',
      writingContext: settingsData.writingContext || '',
      summaryContext: settingsData.summaryContext || '',
      outlineContext: settingsData.outlineContext || '',
      polishContext: settingsData.polishContext || '',
      isDeveloperMode: settingsData.isDeveloperMode || false,
      isDebugMode: settingsData.isDebugMode || false,
      systemPrompts: settingsData.systemPrompts || {
        writing: '',
        summary: '',
        outline: '',
        tags: '',
        polish: ''
      }
    };
    
    setLocalSettings(newLocalSettings);
    console.log('本地状态同步完成:', newLocalSettings);
  };
  
  // Load settings on mount - 只在初始化时执行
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

  // 修改监听逻辑：只在非用户更新且非保存状态时才同步
  useEffect(() => {
    if (settings && !isUserUpdatingRef.current && !isSavingRef.current) {
      console.log('检测到外部settings变化，同步本地状态:', settings);
      syncLocalStateWithSettings(settings);
    }
  }, [settings]);

  // 监听保存状态变化
  useEffect(() => {
    isSavingRef.current = isSaving;
    // 保存完成后，重置用户更新标志并触发设置更新事件
    if (!isSaving && isSavingRef.current) {
      console.log('保存完成，重置状态标志并触发更新事件');
      isUserUpdatingRef.current = false;
      
      // **关键修复：保存完成后触发全局设置更新事件**
      const settingsUpdateEvent = new CustomEvent('settings-updated', {
        detail: { settings: localSettings }
      });
      window.dispatchEvent(settingsUpdateEvent);
      
      toast.success('设置已保存并更新');
    }
  }, [isSaving, localSettings]);

  // 更新单个设置字段 - 添加用户更新标志
  const updateField = (field: keyof AISettings, value: string) => {
    console.log(`用户更新字段 ${field}:`, value.substring(0, 50) + (value.length > 50 ? '...' : ''));
    
    // 标记为用户主动更新
    isUserUpdatingRef.current = true;
    
    setLocalSettings(prev => {
      const newSettings = {
        ...prev,
        [field]: value
      };
      console.log('用户更新后的本地设置字段数量:', Object.keys(newSettings).length);
      return newSettings;
    });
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
