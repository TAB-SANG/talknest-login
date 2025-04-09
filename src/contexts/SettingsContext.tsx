
import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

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
  updateSettings: (newSettings: Partial<AISettings>) => Promise<void>;
  getSettings: () => Promise<AISettings>;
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

  useEffect(() => {
    // 初始化时从localStorage加载设置
    const loadSettings = async () => {
      try {
        const loadedSettings = await getSettings();
        setSettings(loadedSettings);
      } catch (error) {
        console.error('加载设置失败:', error);
      }
    };

    loadSettings();
  }, []);

  const getSettings = async (): Promise<AISettings> => {
    try {
      const savedSettings = localStorage.getItem('aiSettings');
      if (savedSettings) {
        return JSON.parse(savedSettings);
      }
      // 如果没有保存的设置，返回默认设置
      return defaultSettings;
    } catch (error) {
      console.error('获取设置失败:', error);
      return defaultSettings;
    }
  };

  const updateSettings = async (newSettings: Partial<AISettings>): Promise<void> => {
    setIsLoading(true);
    try {
      const currentSettings = await getSettings();
      const updatedSettings = { ...currentSettings, ...newSettings };
      
      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 保存到localStorage
      localStorage.setItem('aiSettings', JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
    } catch (error) {
      console.error('更新设置失败:', error);
      toast.error('更新设置失败');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        isLoading,
        updateSettings,
        getSettings,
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
