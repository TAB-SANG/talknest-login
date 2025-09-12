
import { useSettingsStateCore } from '@/hooks/settings/useSettingsStateCore';
import { useSettingsOperationsCore } from '@/hooks/settings/useSettingsOperationsCore';
import { useSettingsDefaults } from '@/hooks/settings/useSettingsDefaults';
import { ImportContextType } from '@/components/settings/import/types';

/**
 * Main hook to manage settings state in the Settings page
 * @returns Settings state and functions
 */
export function useSettingsState() {
  const {
    localSettings,
    isLoading,
    isSaving,
    updateField,
    syncLocalStateWithSettings,
    updateSettings,
    saveSettings,
  } = useSettingsStateCore();

  const {
    handleSaveSettings,
    loadFullSettingsFromCloud,
  } = useSettingsOperationsCore(
    localSettings,
    syncLocalStateWithSettings,
    updateSettings,
    saveSettings
  );

  const { resetToDefault } = useSettingsDefaults(updateField);

  return {
    isLoading,
    isSaving,
    // Individual getters for backward compatibility
    tagsPrompt: localSettings.tagsPrompt,
    writingPrompt: localSettings.writingPrompt,
    summaryPrompt: localSettings.summaryPrompt,
    outlinePrompt: localSettings.outlinePrompt,
    polishPrompt: localSettings.polishPrompt,
    tagsContext: localSettings.tagsContext,
    writingContext: localSettings.writingContext,
    summaryContext: localSettings.summaryContext,
    outlineContext: localSettings.outlineContext,
    polishContext: localSettings.polishContext,
    // Full settings object for complex components
    localSettings,
    // Individual setters for backward compatibility
    setTagsPrompt: (value: string) => updateField('tagsPrompt', value),
    setWritingPrompt: (value: string) => updateField('writingPrompt', value),
    setSummaryPrompt: (value: string) => updateField('summaryPrompt', value),
    setOutlinePrompt: (value: string) => updateField('outlinePrompt', value),
    setPolishPrompt: (value: string) => updateField('polishPrompt', value),
    setTagsContext: (value: string) => updateField('tagsContext', value),
    setWritingContext: (value: string) => updateField('writingContext', value),
    setSummaryContext: (value: string) => updateField('summaryContext', value),
    setOutlineContext: (value: string) => updateField('outlineContext', value),
    setPolishContext: (value: string) => updateField('polishContext', value),
    // Direct field updater
    updateField,
    // Operations
    handleSaveSettings,
    resetToDefault,
    loadFullSettingsFromCloud,
  };
}
