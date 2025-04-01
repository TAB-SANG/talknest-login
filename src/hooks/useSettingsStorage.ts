
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/contexts/AuthContext';
import { AISettings, defaultSettings } from '@/types/settings';

export function useSettingsStorage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // 从Supabase加载设置
  const loadFromSupabase = async (user: User | null): Promise<AISettings> => {
    if (!user) {
      return loadFromLocalStorage();
    }
    
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('ai_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      
      if (data) {
        // 转换存储的设置到应用格式
        const loadedSettings: AISettings = {
          tagsPrompt: data.tags_prompt || defaultSettings.tagsPrompt,
          writingPrompt: data.writing_prompt || defaultSettings.writingPrompt,
          summaryPrompt: data.summary_prompt || defaultSettings.summaryPrompt,
          tagsContext: data.tags_context || defaultSettings.tagsContext,
          writingContext: data.writing_context || defaultSettings.writingContext,
          summaryContext: data.summary_context || defaultSettings.summaryContext,
        };
        
        return loadedSettings;
      }
      
      return defaultSettings;
    } catch (error) {
      console.error('从Supabase加载设置失败:', error);
      toast.error('加载设置失败，使用默认设置');
      return defaultSettings;
    } finally {
      setIsLoading(false);
    }
  };

  // 从本地存储加载设置
  const loadFromLocalStorage = async (): Promise<AISettings> => {
    try {
      setIsLoading(true);
      const savedSettings = localStorage.getItem('aiSettings');
      if (savedSettings) {
        try {
          const parsedSettings = JSON.parse(savedSettings);
          return {
            ...defaultSettings,
            ...parsedSettings
          };
        } catch (parseError) {
          console.error('解析设置失败:', parseError);
          return defaultSettings;
        }
      }
      return defaultSettings;
    } catch (error) {
      console.error('获取设置失败:', error);
      return defaultSettings;
    } finally {
      setIsLoading(false);
    }
  };

  // 保存设置
  const saveSettings = async (settings: AISettings, user: User | null): Promise<void> => {
    setIsSaving(true);
    try {
      if (user) {
        // 使用upsert保存到Supabase - 这样无论记录是否存在都能正常工作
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
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });
        
        if (error) throw error;
      } else {
        // 保存到localStorage
        localStorage.setItem('aiSettings', JSON.stringify(settings));
      }
      
      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
      return Promise.reject(error);
    } finally {
      setIsSaving(false);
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
