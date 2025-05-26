
import { Novel } from '@/types/novel';
import { toast } from 'sonner';
import { FileSystemSupport } from './FileSystemSupport';
import { DirectoryHandler } from './DirectoryHandler';

/**
 * 小说文件操作服务
 */
export class NovelFileOperations {
  private static readonly FILE_EXTENSION = '.novel.json';

  /**
   * 保存小说到文件
   */
  static async saveNovel(novel: Novel): Promise<boolean> {
    if (!FileSystemSupport.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法保存文件');
      return false;
    }

    if (!await DirectoryHandler.checkPermission()) {
      const selected = await DirectoryHandler.selectDirectory();
      if (!selected) {
        toast.error('未获取文件访问权限，无法保存');
        return false;
      }
    }

    try {
      const dirHandle = DirectoryHandler.getDirectoryHandle();
      if (!dirHandle) {
        toast.error('目录访问失败');
        return false;
      }
      
      const fileName = `${novel.id}${this.FILE_EXTENSION}`;
      const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      
      // 转换日期对象为ISO字符串以便正确序列化
      const novelCopy = JSON.parse(JSON.stringify(novel));
      
      await writable.write(JSON.stringify(novelCopy, null, 2));
      await writable.close();
      
      toast.success(`小说"${novel.title}"已保存到本地文件`);
      return true;
    } catch (error) {
      console.error('保存小说文件失败:', error);
      toast.error('保存小说文件失败');
      return false;
    }
  }

  /**
   * 从文件加载所有小说
   */
  static async loadAllNovels(): Promise<Novel[]> {
    if (!FileSystemSupport.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法加载文件');
      return [];
    }

    if (!await DirectoryHandler.checkPermission()) {
      const selected = await DirectoryHandler.selectDirectory();
      if (!selected) {
        toast.error('未获取文件访问权限，无法加载');
        return [];
      }
    }

    const novels: Novel[] = [];
    const dirHandle = DirectoryHandler.getDirectoryHandle();
    if (!dirHandle) {
      toast.error('目录访问失败');
      return [];
    }
    
    try {
      // 读取目录中的所有文件
      for await (const [name, fileHandle] of dirHandle.entries()) {
        if (name.endsWith(this.FILE_EXTENSION) && fileHandle.kind === 'file') {
          try {
            // 添加类型断言，明确告诉 TypeScript 这是一个 FileSystemFileHandle
            const file = await (fileHandle as FileSystemFileHandle).getFile();
            const content = await file.text();
            const novel = JSON.parse(content) as Novel;
            
            // 确保日期字符串格式正确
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
            
            novels.push(novel);
          } catch (err) {
            console.error(`读取文件 ${name} 失败:`, err);
          }
        }
      }
      
      return novels.sort((a, b) => 
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } catch (error) {
      console.error('加载小说文件失败:', error);
      toast.error('加载小说文件失败');
      return [];
    }
  }

  /**
   * 删除小说文件
   */
  static async deleteNovel(novelId: string): Promise<boolean> {
    if (!FileSystemSupport.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法删除文件');
      return false;
    }

    if (!await DirectoryHandler.checkPermission()) {
      toast.error('未获取文件访问权限，无法删除');
      return false;
    }

    try {
      const dirHandle = DirectoryHandler.getDirectoryHandle();
      if (!dirHandle) {
        toast.error('目录访问失败');
        return false;
      }
      
      const fileName = `${novelId}${this.FILE_EXTENSION}`;
      await dirHandle.removeEntry(fileName);
      toast.success('小说文件已删除');
      return true;
    } catch (error) {
      console.error('删除小说文件失败:', error);
      toast.error('删除小说文件失败');
      return false;
    }
  }
}
