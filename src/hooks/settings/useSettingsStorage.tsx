
import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { AISettings, defaultSettings } from '@/types/settings';
import { useSettingsLocalStorage } from './useSettingsLocalStorage';
import { useSettingsDatabase } from './useSettingsDatabase';
import { appendKnowledgeBaseToContext } from '@/utils/knowledgeBaseUtils';

/**
 * Hook for settings storage operations
 * @param {object} user - Current authenticated user
 * @returns Settings storage operations
 */
export function useSettingsStorage(user: any | null) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState<AISettings | null>(null);

  // Local storage and database hooks
  const { saveToLocalStorage, loadFromLocalStorage } = useSettingsLocalStorage();
  const { 
    isDbLoading, 
    isDbSaving, 
    loadFromDatabase, 
    createDefaultInDatabase, 
    saveToDatabase,
    updateTagsContextInDatabase 
  } = useSettingsDatabase(user);

  /**
   * Load settings from Supabase or localStorage
   */
  const loadSettings = async () => {
    if (user) {
      await loadSettingsFromSupabase();
    } else {
      loadSettingsFromLocalStorage();
    }
  };

  /**
   * Load settings from Supabase for logged-in user
   */
  const loadSettingsFromSupabase = async () => {
    try {
      setIsLoading(true);
      
      // Load settings from database
      const loadedSettings = await loadFromDatabase();
      
      if (loadedSettings) {
        setSettings(loadedSettings);
      } else {
        // Create default settings if none found
        await createDefaultInDatabase();
        setSettings(defaultSettings);
      }
    } catch (error) {
      console.error('从Supabase加载设置失败:', error);
      toast.error('加载设置失败，使用默认设置');
      setSettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Load settings from localStorage for non-logged-in user
   */
  const loadSettingsFromLocalStorage = () => {
    try {
      setIsLoading(true);
      const loadedSettings = loadFromLocalStorage();
      setSettings(loadedSettings);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update settings - 直接更新设置状态
   */
  const updateSettings = async (newSettings: Partial<AISettings>): Promise<void> => {
    if (!settings) return;
    
    try {
      const updatedSettings = { ...settings, ...newSettings };
      
      // 立即更新状态
      setSettings(updatedSettings);
      
      console.log('设置状态已更新:', updatedSettings);
    } catch (error) {
      console.error('更新设置失败:', error);
      toast.error('更新设置失败');
      return Promise.reject(error);
    }
  };

  /**
   * Update tags context with knowledge base content
   */
  const updateTagsContext = async (knowledgeBaseContent: string): Promise<void> => {
    if (!settings) return;
    
    try {
      const updatedTagsContext = appendKnowledgeBaseToContext(
        settings.tagsContext, 
        knowledgeBaseContent
      );
      
      const updatedSettings = {
        ...settings,
        tagsContext: updatedTagsContext
      };
      
      setSettings(updatedSettings);
      
      // Save to storage based on user status
      if (user) {
        const success = await updateTagsContextInDatabase(updatedTagsContext);
        if (!success) throw new Error('更新数据库标签上下文失败');
      } else {
        // Save to localStorage
        saveToLocalStorage(updatedSettings);
      }
      
    } catch (error) {
      console.error('更新标签上下文失败:', error);
      toast.error('更新标签上下文失败');
      return Promise.reject(error);
    }
  };

  /**
   * Save current settings to storage - 修复保存逻辑
   */
  const saveSettings = async (): Promise<void> => {
    const settingsToSave = settings;
    if (!settingsToSave) {
      console.error('没有可保存的设置');
      return;
    }
    
    setIsSaving(true);
    try {
      console.log('开始保存设置到存储:', settingsToSave);
      
      if (user) {
        // Save to Supabase
        const success = await saveToDatabase(settingsToSave);
        if (!success) throw new Error('保存到数据库失败');
      } else {
        // Save to localStorage
        saveToLocalStorage(settingsToSave);
      }
      
      console.log('设置保存到存储成功');
      
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
      return Promise.reject(error);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Get current settings
   */
  const getSettings = useCallback(async (): Promise<AISettings> => {
    if (settings) return settings;
    
    // Return default settings if none loaded
    return defaultSettings;
  }, [settings]);

  return {
    settings,
    localSettings: settings, // 简化状态管理，只维护一个settings状态
    isLoading: isLoading || isDbLoading,
    isSaving: isSaving || isDbSaving,
    loadSettings,
    getSettings,
    updateSettings,
    updateTagsContext,
    saveSettings,
  };
}
