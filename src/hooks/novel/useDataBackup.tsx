
import { Novel } from '@/types/novel';
import { toast } from 'sonner';

export function useDataBackup() {
  // 增强的数据备份功能 - 多层备份策略
  const createMultiLayerBackup = (novels: Novel[]) => {
    try {
      const timestamp = new Date().toISOString();
      const novelsData = JSON.stringify(novels);
      
      // 主存储
      localStorage.setItem('novels', novelsData);
      
      // 第一层备份：常规备份
      localStorage.setItem('novels_backup', novelsData);
      localStorage.setItem('novels_backup_timestamp', timestamp);
      
      // 第二层备份：安全备份（防止意外覆盖）
      localStorage.setItem('novels_safe_backup', novelsData);
      localStorage.setItem('novels_safe_backup_timestamp', timestamp);
      
      // 第三层备份：紧急备份
      localStorage.setItem('novels_emergency_backup', novelsData);
      localStorage.setItem('novels_emergency_backup_timestamp', timestamp);
      
      console.info('小说数据已创建多层备份, 数量:', novels.length, '时间:', timestamp);
      return true;
    } catch (error) {
      console.error('创建多层备份失败:', error);
      toast.error('数据备份失败，请检查存储空间');
      return false;
    }
  };

  // 智能数据恢复功能
  const smartDataRecovery = (): Novel[] => {
    const recoveryOptions = [
      { key: 'novels', name: '主存储' },
      { key: 'novels_backup', name: '常规备份' },
      { key: 'novels_safe_backup', name: '安全备份' },
      { key: 'novels_emergency_backup', name: '紧急备份' },
      { key: 'novels_final_backup', name: '最终备份' },
      { key: 'novels_premerge_backup', name: '合并前备份' }
    ];

    for (const option of recoveryOptions) {
      try {
        const data = localStorage.getItem(option.key);
        if (data) {
          const novels = JSON.parse(data);
          if (Array.isArray(novels) && novels.length > 0) {
            // 验证数据完整性
            const validNovels = novels.filter(novel => 
              novel && novel.id && novel.title && Array.isArray(novel.chapters)
            );
            
            if (validNovels.length > 0) {
              const timestamp = localStorage.getItem(`${option.key}_timestamp`);
              console.info(`从${option.name}成功恢复小说:`, validNovels.length, '本');
              if (timestamp) {
                console.info('备份时间:', timestamp);
                toast.success(`从${option.name}恢复 ${validNovels.length} 本小说 (${new Date(timestamp).toLocaleString()})`);
              } else {
                toast.success(`从${option.name}恢复 ${validNovels.length} 本小说`);
              }
              return validNovels;
            }
          }
        }
      } catch (error) {
        console.error(`从${option.name}恢复失败:`, error);
        continue;
      }
    }

    console.info('没有找到任何可用的小说数据');
    return [];
  };

  return {
    createMultiLayerBackup,
    smartDataRecovery
  };
}
