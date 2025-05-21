
import { useSettingsStorage } from './settings/useSettingsStorage';
import { useKnowledgeBase } from './settings/useKnowledgeBase';
import { useSettingsExport } from './settings/useSettingsExport';
import { AISettings } from '@/types/settings';

/**
 * Main hook for settings operations logic
 * @param {object} user - Current authenticated user
 * @returns Settings operations
 */
export function useSettingsOperations(user: any | null) {
  // Use settings storage hook
  const {
    settings,
    localSettings,
    isLoading,
    isSaving,
    loadSettings,
    getSettings,
    updateSettings,
    updateTagsContext,
    saveSettings,
  } = useSettingsStorage(user);

  // Use knowledge base hook
  const {
    isLoadingKnowledgeBase,
    knowledgeBaseContent,
    loadKnowledgeBase: loadKnowledgeBaseData,
  } = useKnowledgeBase(user, updateTagsContext);

  // Use settings export hook
  const { exportSettings } = useSettingsExport();

  // Wrapper for loadKnowledgeBase to ensure user interface consistency
  const loadKnowledgeBase = async () => {
    return loadKnowledgeBaseData();
  };

  // 获取知识库内容
  const getKnowledgeBase = () => {
    return knowledgeBaseContent;
  };

  // Export current settings
  const handleExportSettings = () => {
    if (settings) {
      exportSettings(settings);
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
    loadKnowledgeBase,
    getKnowledgeBase,
    exportSettings: handleExportSettings
  };
}
