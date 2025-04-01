
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettingsStorage } from '@/hooks/useSettingsStorage';
import { AISettings, SettingsContextType, defaultSettings } from '@/types/settings';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [localSettings, setLocalSettings] = useState<AISettings | null>(null);
  
  const { user } = useAuth();
  const { isLoading, isSaving, loadFromSupabase, loadFromLocalStorage, saveSettings: saveToStorage } = useSettingsStorage();

  // 在用户登录状态变化时加载设置
  useEffect(() => {
    if (user) {
      loadSettingsForUser();
    } else {
      // 用户未登录，尝试从本地存储加载
      loadSettingsForGuest();
    }
  }, [user]);

  const loadSettingsForUser = async () => {
    const loadedSettings = await loadFromSupabase(user);
    setSettings(loadedSettings);
    setLocalSettings(loadedSettings);
  };

  const loadSettingsForGuest = async () => {
    const loadedSettings = await loadFromLocalStorage();
    setSettings(loadedSettings);
    setLocalSettings(loadedSettings);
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
      throw error;
    }
  };

  const saveSettings = async (): Promise<void> => {
    if (!localSettings) return;
    
    try {
      await saveToStorage(localSettings, user);
      setSettings(localSettings);
    } catch (error) {
      console.error('保存设置失败:', error);
      throw error;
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

export type { AISettings } from '@/types/settings';
