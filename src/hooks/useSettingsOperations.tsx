
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { AISettings, defaultSettings } from '@/types/settings';
import { appendKnowledgeBaseToContext, formatKnowledgeBaseForAI } from '@/utils/knowledgeBaseUtils';

/**
 * Hook for settings operations logic
 */
export function useSettingsOperations(user: any | null) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);
  const [knowledgeBaseContent, setKnowledgeBaseContent] = useState<string>('');
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [localSettings, setLocalSettings] = useState<AISettings | null>(null);

  /**
   * Load knowledge base content from Supabase
   */
  const loadKnowledgeBase = async () => {
    try {
      setIsLoadingKnowledgeBase(true);
      
      const { data, error } = await supabase
        .from('knowledge_base')
        .select('axis, tag, explanation, examples')
        .order('axis', { ascending: true });
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        // 将知识库数据格式化为易于AI理解的形式
        const formattedContent = formatKnowledgeBaseForAI(data);
        setKnowledgeBaseContent(formattedContent);
        
        // 自动将知识库内容添加到tagsContext中
        if (localSettings) {
          const updatedTagsContext = appendKnowledgeBaseToContext(localSettings.tagsContext, formattedContent);
          setLocalSettings({
            ...localSettings,
            tagsContext: updatedTagsContext
          });
          
          // 如果用户已登录，将更新保存到Supabase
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
            // 保存到localStorage
            const savedSettings = localStorage.getItem('aiSettings');
            if (savedSettings) {
              const parsedSettings = JSON.parse(savedSettings);
              localStorage.setItem('aiSettings', JSON.stringify({
                ...parsedSettings,
                tagsContext: updatedTagsContext
              }));
            }
          }
          
          // 更新当前设置状态
          setSettings(prev => prev ? {
            ...prev,
            tagsContext: updatedTagsContext
          } : null);
        }
        
        console.info('知识库已加载，包含', data.length, '条记录');
      } else {
        console.info('知识库为空');
      }
      
      return Promise.resolve();
    } catch (error) {
      console.error('加载知识库失败:', error);
      toast.error('加载知识库失败');
      return Promise.reject(error);
    } finally {
      setIsLoadingKnowledgeBase(false);
    }
  };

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
        // 如果没有找到设置，则创建默认设置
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
      // 使用upsert而不是insert，这样即使已存在记录也不会报错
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
   * Get current settings
   */
  const getSettings = async (): Promise<AISettings> => {
    if (settings) return settings;
    
    // 如果没有加载设置，则返回默认设置
    return defaultSettings;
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
   * Save current settings to storage
   */
  const saveSettings = async (): Promise<void> => {
    if (!localSettings) return;
    
    setIsSaving(true);
    try {
      if (user) {
        // 保存到Supabase - 使用upsert而不是update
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
        // 保存到localStorage
        localStorage.setItem('aiSettings', JSON.stringify(localSettings));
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

  return {
    settings,
    localSettings,
    isLoading,
    isSaving,
    isLoadingKnowledgeBase,
    knowledgeBaseContent,
    loadSettings,
    getSettings,
    updateSettings,
    saveSettings,
    loadKnowledgeBase
  };
}
