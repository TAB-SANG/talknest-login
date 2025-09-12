
import { toast } from 'sonner';
import { AISettings } from '@/types/settings';

/**
 * Hook for settings save and load operations
 */
export function useSettingsOperationsCore(
  localSettings: AISettings,
  syncLocalStateWithSettings: (settings: AISettings) => void,
  updateSettings: (settings: Partial<AISettings>) => Promise<void>,
  saveSettings: () => Promise<void>
) {
  
  // 优化保存设置逻辑 - 确保使用最新的localSettings并避免状态冲突
  const handleSaveSettings = async () => {
    try {
      console.log('开始保存设置，当前本地设置:', {
        tagsPromptLength: localSettings.tagsPrompt?.length || 0,
        writingPromptLength: localSettings.writingPrompt?.length || 0,
        summaryPromptLength: localSettings.summaryPrompt?.length || 0,
        outlinePromptLength: localSettings.outlinePrompt?.length || 0,
        tagsContextLength: localSettings.tagsContext?.length || 0,
        writingContextLength: localSettings.writingContext?.length || 0,
        summaryContextLength: localSettings.summaryContext?.length || 0,
        outlineContextLength: localSettings.outlineContext?.length || 0
      });

      // 1. 首先更新context状态，使用当前的localSettings
      await updateSettings(localSettings);
      console.log('Context状态已更新为最新的localSettings');

      // 2. 保存到数据库/本地存储
      await saveSettings();
      console.log('设置已保存到存储');

      // 3. **关键修复：保存成功后立即触发全局更新事件**
      const updateEvent = new CustomEvent('settings-saved', {
        detail: { 
          settings: localSettings,
          timestamp: Date.now()
        }
      });
      window.dispatchEvent(updateEvent);
      
      console.log('设置保存完成并触发全局更新事件');
      toast.success('设置已保存并生效');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // 云端加载设置的函数 - 只在明确需要时调用
  const loadFullSettingsFromCloud = (cloudSettings: Partial<AISettings>) => {
    console.log('从云端加载全量设置:', {
      tagsPromptLength: cloudSettings.tagsPrompt?.length || 0,
      writingPromptLength: cloudSettings.writingPrompt?.length || 0,
      summaryPromptLength: cloudSettings.summaryPrompt?.length || 0,
      outlinePromptLength: cloudSettings.outlinePrompt?.length || 0
    });
    
    // 全量覆盖，确保云端的所有设置都被应用
    const mergedSettings = {
      tagsPrompt: cloudSettings.tagsPrompt || '',
      writingPrompt: cloudSettings.writingPrompt || '',
      summaryPrompt: cloudSettings.summaryPrompt || '',
      outlinePrompt: cloudSettings.outlinePrompt || '',
      polishPrompt: cloudSettings.polishPrompt || '',
      tagsContext: cloudSettings.tagsContext || '',
      writingContext: cloudSettings.writingContext || '',
      summaryContext: cloudSettings.summaryContext || '',
      outlineContext: cloudSettings.outlineContext || '',
      polishContext: cloudSettings.polishContext || '',
      isDeveloperMode: cloudSettings.isDeveloperMode || false,
      isDebugMode: cloudSettings.isDebugMode || false,
      systemPrompts: cloudSettings.systemPrompts || {
        writing: '',
        summary: '',
        outline: '',
        tags: '',
        polish: ''
      }
    };
    
    // 使用强制同步函数来加载云端设置
    syncLocalStateWithSettings(mergedSettings);
    
    // 同时更新context，确保数据一致性
    updateSettings(mergedSettings);
    
    // **关键修复：加载完成后触发更新事件**
    const loadEvent = new CustomEvent('settings-loaded', {
      detail: { 
        settings: mergedSettings,
        source: 'cloud',
        timestamp: Date.now()
      }
    });
    window.dispatchEvent(loadEvent);
    
    console.log('云端设置加载完成，合并后的设置:', {
      fields: Object.keys(mergedSettings).length,
      hasContent: Object.values(mergedSettings).some(v => typeof v === 'string' ? v.length > 0 : false)
    });
  };

  return {
    handleSaveSettings,
    loadFullSettingsFromCloud,
  };
}
