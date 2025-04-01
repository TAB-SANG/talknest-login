
import { supabase } from '@/integrations/supabase/client';
import { AISettings, defaultSettings } from '@/types/settings';
import { toast } from 'sonner';
import { User } from '@supabase/supabase-js';

export function useSettingsStorage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 从Supabase加载设置
  const loadFromSupabase = async (user: User | null): Promise<AISettings> => {
    if (!user) {
      return loadFromLocalStorage();
    }
    
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('ai_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (!data) {
        // 如果没有找到记录，使用默认设置并保存
        const defaultSettingsCopy = { ...defaultSettings };
        await saveToSupabase(defaultSettingsCopy, user);
        return defaultSettingsCopy;
      }
      
      // 将数据库记录映射到应用程序设置
      return {
        tagsPrompt: data.tags_prompt || defaultSettings.tagsPrompt,
        writingPrompt: data.writing_prompt || defaultSettings.writingPrompt,
        summaryPrompt: data.summary_prompt || defaultSettings.summaryPrompt,
        tagsContext: data.tags_context || defaultSettings.tagsContext,
        writingContext: data.writing_context || defaultSettings.writingContext,
        summaryContext: data.summary_context || defaultSettings.summaryContext
      };
    } catch (error) {
      console.error('从Supabase加载设置失败:', error);
      toast.error('从云端加载设置失败');
      return loadFromLocalStorage();
    } finally {
      setIsLoading(false);
    }
  };

  // 从localStorage加载设置
  const loadFromLocalStorage = async (): Promise<AISettings> => {
    setIsLoading(true);
    
    try {
      const savedSettings = localStorage.getItem('ai-settings');
      if (savedSettings) {
        return JSON.parse(savedSettings);
      }
      return { ...defaultSettings };
    } catch (error) {
      console.error('从本地存储加载设置失败:', error);
      return { ...defaultSettings };
    } finally {
      setIsLoading(false);
    }
  };

  // 保存设置到Supabase或localStorage
  const saveSettings = async (settings: AISettings, user: User | null): Promise<void> => {
    setIsSaving(true);
    
    try {
      if (user) {
        await saveToSupabase(settings, user);
      } else {
        saveToLocalStorage(settings);
      }
    } catch (error) {
      console.error('保存设置失败:', error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  // 保存到Supabase
  const saveToSupabase = async (settings: AISettings, user: User): Promise<void> => {
    try {
      const { error } = await supabase
        .from('ai_settings')
        .upsert({
          user_id: user.id,
          tags_prompt: settings.tagsPrompt,
          writing_prompt: settings.writingPrompt,
          summary_prompt: settings.summaryPrompt,
          tags_context: settings.tagsContext,
          writing_context: settings.writingContext,
          summary_context: settings.summaryContext,
          updated_at: new Date().toISOString()
        });
      
      if (error) throw error;
      
      toast.success('设置已保存到云端');
      
      // 同时保存到本地存储，以便离线使用
      saveToLocalStorage(settings);
    } catch (error) {
      console.error('保存到Supabase失败:', error);
      toast.error('保存到云端失败');
      throw error;
    }
  };

  // 保存到localStorage
  const saveToLocalStorage = (settings: AISettings): void => {
    try {
      localStorage.setItem('ai-settings', JSON.stringify(settings));
      toast.success('设置已保存到本地');
    } catch (error) {
      console.error('保存到本地存储失败:', error);
      toast.error('保存到本地失败');
      throw error;
    }
  };

  return {
    isLoading,
    isSaving,
    loadFromSupabase,
    loadFromLocalStorage,
    saveSettings
  };
}

// 添加useState导入
import { useState } from 'react';
