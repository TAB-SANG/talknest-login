
import { AISettings, defaultSettings } from '@/types/settings';

export function useSettingsStorage() {
  const STORAGE_KEY = 'aiSettings';

  const loadSettings = async (): Promise<AISettings> => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEY);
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
      } else {
        return defaultSettings;
      }
    } catch (error) {
      console.error('从本地存储加载设置失败:', error);
      return defaultSettings;
    }
  };

  const saveSettingsToStorage = async (settings: AISettings): Promise<void> => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('保存设置到本地存储失败:', error);
      throw error;
    }
  };

  return {
    loadSettings,
    saveSettingsToStorage
  };
}
