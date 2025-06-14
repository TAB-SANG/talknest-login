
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
      console.log('开始保存设置，当前本地设置:', localSettings);

      // 1. 首先更新context状态，使用当前的localSettings
      await updateSettings(localSettings);
      console.log('Context状态已更新为最新的localSettings');

      // 2. 保存到数据库/本地存储
      await saveSettings();
      console.log('设置已保存到存储');

      // 3. 不需要再次同步，因为localSettings就是最新的
      // 移除可能导致覆盖的同步调用
      
      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // 云端加载设置的函数 - 只在明确需要时调用
  const loadFullSettingsFromCloud = (cloudSettings: Partial<AISettings>) => {
    console.log('从云端加载全量设置:', cloudSettings);
    
    // 全量覆盖，确保云端的所有设置都被应用
    const mergedSettings = {
      tagsPrompt: cloudSettings.tagsPrompt || '',
      writingPrompt: cloudSettings.writingPrompt || '',
      summaryPrompt: cloudSettings.summaryPrompt || '',
      outlinePrompt: cloudSettings.outlinePrompt || '',
      tagsContext: cloudSettings.tagsContext || '',
      writingContext: cloudSettings.writingContext || '',
      summaryContext: cloudSettings.summaryContext || '',
      outlineContext: cloudSettings.outlineContext || '',
    };
    
    // 使用强制同步函数来加载云端设置
    syncLocalStateWithSettings(mergedSettings);
    
    // 同时更新context，确保数据一致性
    updateSettings(mergedSettings);
    
    console.log('云端设置加载完成，合并后的设置:', mergedSettings);
  };

  return {
    handleSaveSettings,
    loadFullSettingsFromCloud,
  };
}
