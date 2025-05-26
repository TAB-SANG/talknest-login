
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { FileSystemSupport } from './FileSystemSupport';

/**
 * 小说导入导出服务
 */
export class NovelImportExport {
  /**
   * 导出所有小说到单个文件
   */
  static async exportAllNovels(novels: Novel[]): Promise<boolean> {
    if (!FileSystemSupport.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法导出文件');
      return false;
    }

    try {
      const exportData = JSON.stringify(novels, null, 2);
      const blob = new Blob([exportData], { type: 'application/json' });
      
      // 使用File System Access API保存文件
      const fileHandle = await window.showSaveFilePicker({
        suggestedName: `小说备份-${new Date().toISOString().split('T')[0]}.json`,
        types: [{
          description: '小说备份文件',
          accept: { 'application/json': ['.json'] },
        }],
      });
      
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      
      toast.success('小说数据导出成功');
      return true;
    } catch (error) {
      console.error('导出小说数据失败:', error);
      toast.error('导出小说数据失败');
      return false;
    }
  }

  /**
   * 导入小说数据
   */
  static async importNovels(): Promise<Novel[] | null> {
    if (!FileSystemSupport.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法导入文件');
      return null;
    }

    try {
      // 让用户选择要导入的文件
      const [fileHandle] = await window.showOpenFilePicker({
        types: [{
          description: '小说备份文件',
          accept: { 'application/json': ['.json'] },
        }],
        multiple: false,
      });
      
      // 添加类型断言，明确告诉 TypeScript 这是一个 FileSystemFileHandle
      const file = await (fileHandle as FileSystemFileHandle).getFile();
      const content = await file.text();
      const importedNovels = JSON.parse(content) as Novel[];
      
      // 确保日期字符串格式正确
      importedNovels.forEach(novel => {
        if (typeof novel.createdAt !== 'string') {
          novel.createdAt = new Date(novel.createdAt).toISOString();
        }
        if (typeof novel.updatedAt !== 'string') {
          novel.updatedAt = new Date(novel.updatedAt).toISOString();
        }
        novel.chapters.forEach(chapter => {
          if (typeof chapter.createdAt !== 'string') {
            chapter.createdAt = new Date(chapter.createdAt).toISOString();
          }
          if (typeof chapter.updatedAt !== 'string') {
            chapter.updatedAt = new Date(chapter.updatedAt).toISOString();
          }
        });
      });
      
      toast.success(`成功导入 ${importedNovels.length} 本小说`);
      return importedNovels;
    } catch (error) {
      console.error('导入小说数据失败:', error);
      toast.error('导入小说数据失败');
      return null;
    }
  }
}
