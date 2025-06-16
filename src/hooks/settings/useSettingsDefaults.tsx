
import { AISettings } from '@/types/settings';
import { usePromptDebugger } from '@/hooks/usePromptDebugger';

/**
 * Hook for managing default settings
 */
export function useSettingsDefaults(updateField: (field: keyof AISettings, value: string) => void) {
  const { getPromptById } = usePromptDebugger();
  
  // Reset setting to default
  const resetToDefault = (setting: string) => {
    switch (setting) {
      case 'tagsPrompt':
        const defaultTagsPrompt = getPromptById('tags-default-prompt');
        updateField('tagsPrompt', defaultTagsPrompt);
        break;
      case 'writingPrompt':
        const defaultWritingPrompt = getPromptById('writing-system-prompt');
        updateField('writingPrompt', defaultWritingPrompt);
        break;
      case 'summaryPrompt':
        const defaultSummaryPrompt = getPromptById('summary-default-prompt');
        updateField('summaryPrompt', defaultSummaryPrompt);
        break;
      case 'outlinePrompt':
        const defaultOutlinePrompt = getPromptById('outline-default-prompt');
        updateField('outlinePrompt', defaultOutlinePrompt);
        break;
      case 'tagsContext':
        updateField('tagsContext', '');
        break;
      case 'writingContext':
        updateField('writingContext', '');
        break;
      case 'summaryContext':
        updateField('summaryContext', '');
        break;
      case 'outlineContext':
        updateField('outlineContext', '');
        break;
      default:
        break;
    }
  };

  return {
    resetToDefault,
  };
}
