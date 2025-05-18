import { Novel } from '@/types/novel';
import { toast } from 'sonner';

export class NovelFileService {
  private static readonly FILE_EXTENSION = '.novel.json';
  private static directoryHandle: FileSystemDirectoryHandle | null = null;

  /**
   * 检查浏览器是否支持File System Access API
   */
  static isSupported(): boolean {
    return 'showDirectoryPicker' in window && 
           'showSaveFilePicker' in window && 
           'showOpenFilePicker' in window;
  }

  /**
   * 请求用户选择一个目录来存储小说文件
   */
  static async selectDirectory(): Promise<boolean> {
    try {
      // 首先检查API可用性
      if (!this.isSupported()) {
        toast.error('您的浏览器不支持文件系统访问API，无法使用此功能');
        return false;
      }
      
      // 请求用户选择一个目录
      const dirHandle = await window.showDirectoryPicker({
        id: 'novel-files',
        mode: 'readwrite',
        startIn: 'documents'
      });
      
      this.directoryHandle = dirHandle;
      localStorage.setItem('novel-directory-granted', 'true');
      return true;
    } catch (error) {
      console.error('选择目录失败:', error);
      return false;
    }
  }

  /**
   * 检查是否已经获取了目录访问权限
   */
  static async checkPermission(): Promise<boolean> {
    if (!this.isSupported()) {
      return false;
    }

    if (!this.directoryHandle) {
      const granted = localStorage.getItem('novel-directory-granted') === 'true';
      if (granted) {
        try {
          await this.selectDirectory();
          return !!this.directoryHandle;
        } catch {
          return false;
        }
      }
      return false;
    }
    
    // 验证权限是否仍然有效
    try {
      await this.directoryHandle.requestPermission({ mode: 'readwrite' });
      return true;
    } catch {
      this.directoryHandle = null;
      localStorage.removeItem('novel-directory-granted');
      return false;
    }
  }

  /**
   * 保存小说到文件
   */
  static async saveNovel(novel: Novel): Promise<boolean> {
    if (!this.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法保存文件');
      return false;
    }

    if (!await this.checkPermission()) {
      const selected = await this.selectDirectory();
      if (!selected) {
        toast.error('未获取文件访问权限，无法保存');
        return false;
      }
    }

    try {
      const fileName = `${novel.id}${this.FILE_EXTENSION}`;
      const fileHandle = await this.directoryHandle!.getFileHandle(fileName, { create: true });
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
    if (!this.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法加载文件');
      return [];
    }

    if (!await this.checkPermission()) {
      const selected = await this.selectDirectory();
      if (!selected) {
        toast.error('未获取文件访问权限，无法加载');
        return [];
      }
    }

    const novels: Novel[] = [];
    
    try {
      // 读取目录中的所有文件
      for await (const [name, fileHandle] of this.directoryHandle!.entries()) {
        if (name.endsWith(this.FILE_EXTENSION) && fileHandle.kind === 'file') {
          try {
            // 修复：添加类型断言，明确告诉 TypeScript 这是一个 FileSystemFileHandle
            const file = await (fileHandle as FileSystemFileHandle).getFile();
            const content = await file.text();
            const novel = JSON.parse(content) as Novel;
            
            // 确保日期对象正确恢复
            novel.createdAt = new Date(novel.createdAt);
            novel.updatedAt = new Date(novel.updatedAt);
            novel.chapters.forEach(chapter => {
              chapter.createdAt = new Date(chapter.createdAt);
              chapter.updatedAt = new Date(chapter.updatedAt);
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
    if (!this.isSupported()) {
      toast.error('您的浏览器不支持文件系统访问API，无法删除文件');
      return false;
    }

    if (!await this.checkPermission()) {
      toast.error('未获取文件访问权限，无法删除');
      return false;
    }

    try {
      const fileName = `${novelId}${this.FILE_EXTENSION}`;
      await this.directoryHandle!.removeEntry(fileName);
      toast.success('小说文件已删除');
      return true;
    } catch (error) {
      console.error('删除小说文件失败:', error);
      toast.error('删除小说文件失败');
      return false;
    }
  }

  /**
   * 导出所有小说到单个文件
   */
  static async exportAllNovels(novels: Novel[]): Promise<boolean> {
    if (!this.isSupported()) {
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
    if (!this.isSupported()) {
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
      
      // 修复：添加类型断言，明确告诉 TypeScript 这是一个 FileSystemFileHandle
      const file = await (fileHandle as FileSystemFileHandle).getFile();
      const content = await file.text();
      const importedNovels = JSON.parse(content) as Novel[];
      
      // 确保日期对象正确恢复
      importedNovels.forEach(novel => {
        novel.createdAt = new Date(novel.createdAt);
        novel.updatedAt = new Date(novel.updatedAt);
        novel.chapters.forEach(chapter => {
          chapter.createdAt = new Date(chapter.createdAt);
          chapter.updatedAt = new Date(chapter.updatedAt);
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
