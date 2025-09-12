import { AISettings, getDefaultSettings } from '@/types/settings';

/**
 * Hook for managing settings defaults and reset functionality
 */
export function useSettingsDefaults(updateField: (field: keyof AISettings, value: any) => void) {
  
  const defaultSettings = getDefaultSettings();
  
  /**
   * Reset a specific setting to its default value
   */
  const resetToDefault = (setting: string) => {
    console.log(`重置设置 ${setting} 为默认值`);
    
    if (setting.startsWith('systemPrompts.')) {
      const promptType = setting.split('.')[1] as keyof typeof defaultSettings.systemPrompts;
      updateField('systemPrompts', {
        ...defaultSettings.systemPrompts,
        [promptType]: defaultSettings.systemPrompts[promptType]
      });
    } else {
      const key = setting as keyof AISettings;
      if (key in defaultSettings) {
        updateField(key, defaultSettings[key]);
      }
    }
  };

  return {
    resetToDefault,
  };
}