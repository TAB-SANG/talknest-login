
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export type AISettings = {
  tagsPrompt: string;
  writingPrompt: string;
  summaryPrompt: string;
  tagsContext: string;
  writingContext: string;
  summaryContext: string;
};

type SettingsContextType = {
  settings: AISettings | null;
  isLoading: boolean;
  isSaving: boolean;
  isLoadingKnowledgeBase: boolean;
  knowledgeBaseContent: string;
  updateSettings: (newSettings: Partial<AISettings>) => Promise<void>;
  getSettings: () => Promise<AISettings>;
  saveSettings: () => Promise<void>;
  loadKnowledgeBase: () => Promise<void>;
};

const defaultSettings: AISettings = {
  tagsPrompt: '你是一个标签维度专家。请根据用户提供的作品类型和主题，从知识库中选择16-22个最适合的标签维度。这些标签将用于指导小说写作。请确保标签覆盖多个方面且相互配合。',
  writingPrompt: '你是一个小说写作专家。请根据用户的要求，结合最新一章内容和摘要，创作高质量的小说内容。确保风格一致，情节流畅，符合用户期望。',
  summaryPrompt: '你是一个小说摘要专家。请根据提供的小说内容，创建一个简洁但全面的摘要。摘要应包含主要情节发展、人物关系和关键转折点，但不要包含过多细节。',
  tagsContext: '',
  writingContext: '',
  summaryContext: '',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localSettings, setLocalSettings] = useState<AISettings | null>(null);
  const [isLoadingKnowledgeBase, setIsLoadingKnowledgeBase] = useState(false);
  const [knowledgeBaseContent, setKnowledgeBaseContent] = useState<string>('');
  const { user } = useAuth();

  // 在用户登录状态变化时加载设置
  useEffect(() => {
    if (user) {
      loadSettingsFromSupabase();
      loadKnowledgeBase();
    } else {
      // 用户未登录，尝试从本地存储加载
      loadSettingsFromLocalStorage();
    }
  }, [user]);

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

  // 格式化知识库数据为AI可用的格式
  const formatKnowledgeBaseForAI = (data: any[]) => {
    // 按轴分组整理数据
    const axisDictionary: Record<string, any[]> = {};
    
    data.forEach(item => {
      if (!axisDictionary[item.axis]) {
        axisDictionary[item.axis] = [];
      }
      axisDictionary[item.axis].push(item);
    });
    
    // 构建格式化的文本
    let formattedText = '# 标签维度知识库\n\n';
    
    Object.entries(axisDictionary).forEach(([axis, items]) => {
      formattedText += `## ${axis}\n\n`;
      
      items.forEach(item => {
        formattedText += `### ${item.tag}\n`;
        
        if (item.explanation) {
          formattedText += `${item.explanation}\n\n`;
        }
        
        if (item.examples) {
          formattedText += `**示例**: ${item.examples}\n\n`;
        }
      });
      
      formattedText += '\n';
    });
    
    return formattedText;
  };

  // 将知识库内容添加到上下文中，避免重复
  const appendKnowledgeBaseToContext = (existingContext: string, knowledgeBaseContent: string) => {
    // 检查现有上下文是否已包含知识库内容（基于标题检查）
    if (existingContext.includes('# 标签维度知识库')) {
      // 如果已包含，则替换旧的知识库内容
      const beforeKnowledgeBase = existingContext.split('# 标签维度知识库')[0];
      const updatedContext = beforeKnowledgeBase.trim() + '\n\n' + knowledgeBaseContent;
      return updatedContext;
    } else {
      // 如果不包含，则添加到现有内容之后
      const updatedContext = existingContext
        ? existingContext.trim() + '\n\n' + knowledgeBaseContent
        : knowledgeBaseContent;
      
      return updatedContext;
    }
  };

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

  const loadSettingsFromLocalStorage = async () => {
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

  const createDefaultSettingsInSupabase = async () => {
    if (!user) return;
    
    try {
      const { error } = await supabase.from('ai_settings').insert({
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
        // 保存到Supabase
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

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoading,
        isSaving,
        isLoadingKnowledgeBase,
        knowledgeBaseContent,
        updateSettings,
        getSettings,
        saveSettings,
        loadKnowledgeBase,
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
