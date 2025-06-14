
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
      console.log('[settings] 用户已登录，准备从 Supabase 加载设置');
      await loadSettingsFromSupabase();
    } else {
      console.log('[settings] 用户未登录，准备从 localStorage 加载设置');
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
        console.log('[settings] 从 Supabase 加载到的设置:', loadedSettings);
      } else {
        // Create default settings if none found
        await createDefaultInDatabase();
        setSettings(defaultSettings);
        console.log('[settings] Supabase 无设置，创建并使用默认设置');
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
   * Update settings - 立即更新设置状态，确保同步
   */
  const updateSettings = async (newSettings: Partial<AISettings>): Promise<void> => {
    // 直接用 newSettings 覆盖（合成旧+新，且优先新）
    const mergedSettings = { ...defaultSettings, ...(settings || {}), ...newSettings };
    
    // 立即更新状态
    setSettings(mergedSettings);
    
    // 如果有用户，立即保存到本地存储作为备份
    if (!user) {
      saveToLocalStorage(mergedSettings);
    }
    
    console.log('设置状态已更新:', mergedSettings);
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
   * Save current settings to storage - 优化保存逻辑，确保数据一致性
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
        console.log('[settings] 保存到 Supabase 成功');
        
        // 重新从数据库加载确保同步
        const reloadedSettings = await loadFromDatabase();
        if (reloadedSettings) {
          setSettings(reloadedSettings);
          console.log('[settings] 保存后重新加载设置完成');
        }
      } else {
        // Save to localStorage
        saveToLocalStorage(settingsToSave);
        console.log('[settings] 保存本地设置成功');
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
    isLoading: isLoading || isDbLoading,
    isSaving: isSaving || isDbSaving,
    loadSettings,
    getSettings,
    updateSettings,
    updateTagsContext,
    saveSettings,
  };
}
