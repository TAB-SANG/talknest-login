import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AISettings, defaultSettings } from '@/types/settings';
import { toast } from 'sonner';

/**
 * Hook for database operations for settings
 * @param user Current authenticated user
 * @returns Settings database operations
 */
export function useSettingsDatabase(user: any | null) {
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [isDbSaving, setIsDbSaving] = useState(false);

  /**
   * Load settings from Supabase
   * @returns Loaded settings or null if failed
   */
  const loadFromDatabase = async (): Promise<AISettings | null> => {
    if (!user) return null;
    
    try {
      setIsDbLoading(true);
      
      // Load settings from Supabase
      const { data, error } = await supabase
        .from('ai_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        // Convert stored settings to application format with proper fallbacks
        const loadedSettings: AISettings = {
          tagsPrompt: data.tags_prompt || defaultSettings.tagsPrompt,
          writingPrompt: data.writing_prompt || defaultSettings.writingPrompt,
          summaryPrompt: data.summary_prompt || defaultSettings.summaryPrompt,
          outlinePrompt: data.outline_prompt || defaultSettings.outlinePrompt,
          polishPrompt: (data as any).polish_prompt || defaultSettings.polishPrompt,
          tagsContext: data.tags_context || defaultSettings.tagsContext,
          writingContext: data.writing_context || defaultSettings.writingContext,
          summaryContext: data.summary_context || defaultSettings.summaryContext,
          outlineContext: data.outline_context || defaultSettings.outlineContext,
          polishContext: (data as any).polish_context || defaultSettings.polishContext,
          isDeveloperMode: (data as any).is_developer_mode || defaultSettings.isDeveloperMode,
          isDebugMode: (data as any).is_debug_mode || defaultSettings.isDebugMode,
          systemPrompts: (data as any).system_prompts ? JSON.parse((data as any).system_prompts) : defaultSettings.systemPrompts,
        };
        
        return loadedSettings;
      } 
      return null;
    } catch (error) {
      console.error('从Supabase加载设置失败:', error);
      toast.error('加载设置失败');
      return null;
    } finally {
      setIsDbLoading(false);
    }
  };

  /**
   * Create default settings in Supabase
   * @returns Success status
   */
  const createDefaultInDatabase = async (): Promise<boolean> => {
    if (!user) return false;
    
    try {
      setIsDbSaving(true);
      // Use upsert to avoid errors if record already exists
      const { error } = await supabase
        .from('ai_settings')
        .upsert({
          user_id: user.id,
          tags_prompt: defaultSettings.tagsPrompt,
          writing_prompt: defaultSettings.writingPrompt,
          summary_prompt: defaultSettings.summaryPrompt,
          outline_prompt: defaultSettings.outlinePrompt,
          polish_prompt: defaultSettings.polishPrompt,
          tags_context: defaultSettings.tagsContext,
          writing_context: defaultSettings.writingContext,
          summary_context: defaultSettings.summaryContext,
          outline_context: defaultSettings.outlineContext,
          polish_context: defaultSettings.polishContext,
          is_developer_mode: defaultSettings.isDeveloperMode,
          is_debug_mode: defaultSettings.isDebugMode,
          system_prompts: JSON.stringify(defaultSettings.systemPrompts),
        }, {
          onConflict: 'user_id'
        });
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('创建默认设置失败:', error);
      return false;
    } finally {
      setIsDbSaving(false);
    }
  };

  /**
   * Save settings to Supabase
   * @param settings Settings to save
   * @returns Success status
   */
  const saveToDatabase = async (settings: AISettings): Promise<boolean> => {
    if (!user) return false;
    
    try {
      setIsDbSaving(true);
      
      // First check if record exists
      const { data: existingData } = await supabase
        .from('ai_settings')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      
      const settingsData = {
        tags_prompt: settings.tagsPrompt,
        writing_prompt: settings.writingPrompt,
        summary_prompt: settings.summaryPrompt,
        outline_prompt: settings.outlinePrompt,
        polish_prompt: settings.polishPrompt,
        tags_context: settings.tagsContext,
        writing_context: settings.writingContext,
        summary_context: settings.summaryContext,
        outline_context: settings.outlineContext,
        polish_context: settings.polishContext,
        is_developer_mode: settings.isDeveloperMode,
        is_debug_mode: settings.isDebugMode,
        system_prompts: JSON.stringify(settings.systemPrompts),
        updated_at: new Date().toISOString(),
      };
      
      if (existingData) {
        // Update existing record
        const { error } = await supabase
          .from('ai_settings')
          .update(settingsData)
          .eq('user_id', user.id);
        
        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from('ai_settings')
          .insert({
            user_id: user.id,
            ...settingsData,
          });
        
        if (error) throw error;
      }
      
      return true;
    } catch (error) {
      console.error('保存设置到Supabase失败:', error);
      return false;
    } finally {
      setIsDbSaving(false);
    }
  };

  /**
   * Update tags context in database
   * @param tagsContext New tags context
   * @returns Success status
   */
  const updateTagsContextInDatabase = async (tagsContext: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      setIsDbSaving(true);
      const { error } = await supabase
        .from('ai_settings')
        .update({
          tags_context: tagsContext,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('更新标签上下文失败:', error);
      return false;
    } finally {
      setIsDbSaving(false);
    }
  };

  /**
   * Update outline context in database
   * @param outlineContext New outline context
   * @returns Success status
   */
  const updateOutlineContextInDatabase = async (outlineContext: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      setIsDbSaving(true);
      const { error } = await supabase
        .from('ai_settings')
        .update({
          outline_context: outlineContext,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);
      
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('更新大纲上下文失败:', error);
      return false;
    } finally {
      setIsDbSaving(false);
    }
  };

  return {
    isDbLoading,
    isDbSaving,
    loadFromDatabase,
    createDefaultInDatabase,
    saveToDatabase,
    updateTagsContextInDatabase,
    updateOutlineContextInDatabase
  };
}