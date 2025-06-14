
import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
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
  const { user } = useAuth();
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
        await loadKnowledgeBase();
        console.log('[SettingsProvider] 已加载知识库');
      }
    })();
    // 依赖项调整为 user，settings 不在依赖里，避免死循环
    // eslint-disable-next-line
  }, [user]);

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
