
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { AISettings, defaultSettings } from '@/types/settings';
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
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // Load settings from Supabase
      const { data, error } = await supabase
        .from('ai_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        // Convert stored settings to application format
        const loadedSettings: AISettings = {
          tagsPrompt: data.tags_prompt || defaultSettings.tagsPrompt,
          writingPrompt: data.writing_prompt || defaultSettings.writingPrompt,
          summaryPrompt: data.summary_prompt || defaultSettings.summaryPrompt,
          tagsContext: data.tags_context || defaultSettings.tagsContext,
          writingContext: data.writing_context || defaultSettings.writingContext,
          summaryContext: data.summary_context || defaultSettings.summaryContext,
        };
        
        setSettings(loadedSettings);
        setLocalSettings(loadedSettings);
      } else {
        // Create default settings if none found
        await createDefaultSettingsInSupabase();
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
      const savedSettings = localStorage.getItem('aiSettings');
      if (savedSettings) {
        try {
          const parsedSettings = JSON.parse(savedSettings);
          const loadedSettings = {
            ...defaultSettings,
            ...parsedSettings
          };
          setSettings(loadedSettings);
          setLocalSettings(loadedSettings);
        } catch (parseError) {
          console.error('解析设置失败:', parseError);
          setSettings(defaultSettings);
          setLocalSettings(defaultSettings);
        }
      } else {
        setSettings(defaultSettings);
        setLocalSettings(defaultSettings);
      }
    } catch (error) {
      console.error('获取设置失败:', error);
      setSettings(defaultSettings);
      setLocalSettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Create default settings in Supabase for new user
   */
  const createDefaultSettingsInSupabase = async () => {
    if (!user) return;
    
    try {
      // Use upsert to avoid errors if record already exists
      const { error } = await supabase
        .from('ai_settings')
        .upsert({
          user_id: user.id,
          tags_prompt: defaultSettings.tagsPrompt,
          writing_prompt: defaultSettings.writingPrompt,
          summary_prompt: defaultSettings.summaryPrompt,
          tags_context: defaultSettings.tagsContext,
          writing_context: defaultSettings.writingContext,
          summary_context: defaultSettings.summaryContext,
        });
      
      if (error) throw error;
    } catch (error) {
      console.error('创建默认设置失败:', error);
      throw error;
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
      
      // Save to storage if user is logged in
      if (user) {
        const { error } = await supabase
          .from('ai_settings')
          .update({
            tags_context: updatedTagsContext,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', user.id);
        
        if (error) throw error;
      } else {
        // Save to localStorage
        const savedSettings = localStorage.getItem('aiSettings');
        if (savedSettings) {
          const parsedSettings = JSON.parse(savedSettings);
          localStorage.setItem('aiSettings', JSON.stringify({
            ...parsedSettings,
            tagsContext: updatedTagsContext
          }));
        }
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
   * Save current settings to storage
   */
  const saveSettings = async (): Promise<void> => {
    if (!localSettings) return;
    
    setIsSaving(true);
    try {
      if (user) {
        // Save to Supabase
        const { error } = await supabase
          .from('ai_settings')
          .upsert({
            user_id: user.id,
            tags_prompt: localSettings.tagsPrompt,
            writing_prompt: localSettings.writingPrompt,
            summary_prompt: localSettings.summaryPrompt,
            tags_context: localSettings.tagsContext,
            writing_context: localSettings.writingContext,
            summary_context: localSettings.summaryContext,
            updated_at: new Date().toISOString(),
          });
        
        if (error) throw error;
      } else {
        // Save to localStorage
        localStorage.setItem('aiSettings', JSON.stringify(localSettings));
      }
      
      // Update current settings state
      setSettings(localSettings);
      toast.success('设置已保存');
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
  const getSettings = async (): Promise<AISettings> => {
    if (settings) return settings;
    
    // Return default settings if none loaded
    return defaultSettings;
  };

  return {
    settings,
    localSettings,
    isLoading,
    isSaving,
    loadSettings,
    getSettings,
    updateSettings,
    updateTagsContext,
    saveSettings,
  };
}
