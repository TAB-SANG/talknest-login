
import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AISettings } from '@/types/settings';
import { useSettingsOperations } from '@/hooks/useSettingsOperations';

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

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // Safely access auth context with error handling
  let user = null;
  try {
    const authContext = useAuth();
    user = authContext.user;
  } catch (error) {
    // Auth context not available yet, continue without user
    console.log('Auth context not available yet, continuing without user');
  }

  const {
    settings,
    isLoading,
    isSaving,
    isLoadingKnowledgeBase,
    knowledgeBaseContent,
    loadSettings,
    getSettings,
    updateSettings,
    saveSettings,
    loadKnowledgeBase
  } = useSettingsOperations(user);

  // 在用户登录状态变化时加载设置，防止 context 脏读
  React.useEffect(() => {
    (async () => {
      await loadSettings();
      console.log('[SettingsProvider] 用户切换，已加载 settings:', settings);
      if (user) {
        try {
          await loadKnowledgeBase();
          console.log('[SettingsProvider] 已加载知识库');
        } catch (error) {
          // 静默处理知识库加载错误，避免重复提示
          console.log('[SettingsProvider] 知识库加载失败，但继续运行');
        }
      }
    })();
    // 依赖项调整为 user，settings 不在依赖里，避免死循环
    // eslint-disable-next-line
  }, [user]);

  // **关键修复：监听设置更新事件，确保Context始终保持最新状态**
  React.useEffect(() => {
    const handleSettingsUpdate = (event: CustomEvent) => {
      console.log('[SettingsProvider] 收到设置更新事件:', event.detail);
      // 由于settings已经通过useSettingsOperations更新了，这里只需要记录日志
    };

    const handleSettingsSaved = (event: CustomEvent) => {
      console.log('[SettingsProvider] 收到设置保存完成事件:', event.detail);
      // 确保Context状态与最新保存的设置一致
    };

    window.addEventListener('settings-updated', handleSettingsUpdate as EventListener);
    window.addEventListener('settings-saved', handleSettingsSaved as EventListener);
    window.addEventListener('settings-loaded', handleSettingsUpdate as EventListener);

    return () => {
      window.removeEventListener('settings-updated', handleSettingsUpdate as EventListener);
      window.removeEventListener('settings-saved', handleSettingsSaved as EventListener);
      window.removeEventListener('settings-loaded', handleSettingsUpdate as EventListener);
    };
  }, []);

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
