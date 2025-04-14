
import { AISettings, defaultSettings } from '@/types/settings';
import { toast } from 'sonner';

/**
 * Hook for local storage operations for settings
 * @returns Settings localStorage operations
 */
export function useSettingsLocalStorage() {
  /**
   * Save settings to localStorage
   * @param settings Settings to save
   */
  const saveToLocalStorage = (settings: AISettings): void => {
    try {
      localStorage.setItem('aiSettings', JSON.stringify(settings));
    } catch (error) {
      console.error('保存设置到localStorage失败:', error);
      toast.error('保存设置失败');
    }
  };

  /**
   * Load settings from localStorage
   * @returns Loaded settings or default settings
   */
  const loadFromLocalStorage = (): AISettings => {
    try {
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
      console.error('从localStorage获取设置失败:', error);
      return defaultSettings;
    }
  };

  return {
    saveToLocalStorage,
    loadFromLocalStorage
  };
}
