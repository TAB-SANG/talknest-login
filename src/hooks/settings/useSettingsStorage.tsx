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
  const [localSettings, setLocalSettings] = useState<AISettings | null>(null);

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
        setLocalSettings(loadedSettings);
      } else {
        // Create default settings if none found
        await createDefaultInDatabase();
        setSettings(defaultSettings);
        setLocalSettings(defaultSettings);
      }
    } catch (error) {
      console.error('从Supabase加载设置失败:', error);
      toast.error('加载设置失败，使用默认设置');
      setSettings(defaultSettings);
      setLocalSettings(defaultSettings);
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
      setLocalSettings(loadedSettings);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update settings locally
   */
  const updateSettings = async (newSettings: Partial<AISettings>): Promise<void> => {
    if (!localSettings) return;
    
    try {
      const updatedSettings = { ...localSettings, ...newSettings };
      setLocalSettings(updatedSettings);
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
    if (!localSettings) return;
    
    try {
      const updatedTagsContext = appendKnowledgeBaseToContext(
        localSettings.tagsContext, 
        knowledgeBaseContent
      );
      
      const updatedSettings = {
        ...localSettings,
        tagsContext: updatedTagsContext
      };
      
      setLocalSettings(updatedSettings);
      
      // Save to storage based on user status
      if (user) {
        const success = await updateTagsContextInDatabase(updatedTagsContext);
        if (!success) throw new Error('更新数据库标签上下文失败');
      } else {
        // Save to localStorage
        saveToLocalStorage({
          ...localSettings,
          tagsContext: updatedTagsContext
        });
      }
      
      // Update current settings state
      setSettings(prev => prev ? {
        ...prev,
        tagsContext: updatedTagsContext
      } : null);
      
    } catch (error) {
      console.error('更新标签上下文失败:', error);
      toast.error('更新标签上下文失败');
      return Promise.reject(error);
    }
  };

  /**
   * Save current settings to storage - 修复保存后状态不同步的问题
   */
  const saveSettings = async (): Promise<void> => {
    if (!localSettings) return;
    
    setIsSaving(true);
    try {
      if (user) {
        // Save to Supabase
        const success = await saveToDatabase(localSettings);
        if (!success) throw new Error('保存到数据库失败');
      } else {
        // Save to localStorage
        saveToLocalStorage(localSettings);
      }
      
      // 立即更新当前设置状态，确保UI显示最新数据
      setSettings({ ...localSettings });
      console.log('设置已保存并更新状态:', localSettings);
      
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
    localSettings,
    isLoading: isLoading || isDbLoading,
    isSaving: isSaving || isDbSaving,
    loadSettings,
    getSettings,
    updateSettings,
    updateTagsContext,
    saveSettings,
  };
}
