
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext'; // Updated import path
import { useSettingsStorage } from '@/hooks/useSettingsStorage';
import { AISettings, defaultSettings } from '@/types/settings';

type SettingsContextType = {
  settings: AISettings | null;
  isLoading: boolean;
  isSaving: boolean;
  updateSettings: (newSettings: Partial<AISettings>) => Promise<void>;
  getSettings: () => Promise<AISettings>;
  saveSettings: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localSettings, setLocalSettings] = useState<AISettings | null>(null);
  const { user } = useAuth();
  const { loadSettings, saveSettingsToStorage } = useSettingsStorage();

  // 在用户登录状态变化时加载设置
  useEffect(() => {
    if (user) {
      loadSettingsFromSupabase();
    } else {
      // 用户未登录，尝试从本地存储加载
      loadSettingsFromLocalStorage();
    }
  }, [user]);

  const loadSettingsFromSupabase = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      
      // 从Supabase加载设置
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
        
        setSettings(loadedSettings);
        setLocalSettings(loadedSettings);
      } else {
        // 如果没有找到设置，则使用默认设置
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

  const loadSettingsFromLocalStorage = async () => {
    try {
      setIsLoading(true);
      const loadedSettings = await loadSettings();
      setSettings(loadedSettings);
      setLocalSettings(loadedSettings);
    } catch (error) {
      console.error('获取设置失败:', error);
      setSettings(defaultSettings);
      setLocalSettings(defaultSettings);
    } finally {
      setIsLoading(false);
    }
  };

  const getSettings = async (): Promise<AISettings> => {
    if (settings) return settings;
    
    // 如果没有加载设置，则返回默认设置
    return defaultSettings;
  };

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

  const saveSettings = async (): Promise<void> => {
    if (!localSettings) return;
    
    setIsSaving(true);
    try {
      if (user) {
        // 使用upsert保存到Supabase - 这样无论记录是否存在都能正常工作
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
          }, { onConflict: 'user_id' });
        
        if (error) throw error;
      } else {
        // 保存到localStorage
        await saveSettingsToStorage(localSettings);
      }
      
      // 更新当前设置状态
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

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoading,
        isSaving,
        updateSettings,
        getSettings,
        saveSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
