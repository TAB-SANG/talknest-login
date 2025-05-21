
import { AISettings } from '@/types/settings';
import { toast } from 'sonner';

/**
 * Hook for exporting settings
 */
export function useSettingsExport() {
  /**
   * Export settings to a JSON file
   */
  const exportSettings = (settings: AISettings) => {
    try {
      // Create a JSON blob
      const settingsJSON = JSON.stringify(settings, null, 2);
      const blob = new Blob([settingsJSON], { type: 'application/json' });
      
      // Create a download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ai-settings-${new Date().toISOString().split('T')[0]}.json`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('设置导出成功');
    } catch (error) {
      console.error('导出设置失败:', error);
      toast.error('导出设置失败');
    }
  };

  return { exportSettings };
}
