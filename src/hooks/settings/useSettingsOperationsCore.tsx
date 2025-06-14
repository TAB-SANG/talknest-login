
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
  
  // 优化保存设置逻辑 - 确保立即同步状态并强制更新UI
  const handleSaveSettings = async () => {
    try {
      console.log('开始保存设置，当前本地设置:', localSettings);

      // 1. 立即更新context状态，确保其他组件能立即获取到最新数据
      await updateSettings(localSettings);
      console.log('Context状态已更新');

      // 2. 立即强制同步本地状态，确保UI显示最新内容
      syncLocalStateWithSettings(localSettings);
      console.log('本地状态已强制同步');

      // 3. 保存到数据库/本地存储
      await saveSettings();
      console.log('设置已保存到存储');

      // 4. 再次确认状态同步，防止异步操作导致的状态丢失
      syncLocalStateWithSettings(localSettings);
      
      toast.success('设置已保存');
    } catch (error) {
      console.error('保存设置失败:', error);
      toast.error('保存设置失败');
    }
  };

  // 新增：全量加载云端设置的函数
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
    
    // 立即更新本地状态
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
