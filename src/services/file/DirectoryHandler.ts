
import { toast } from 'sonner';
import { FileSystemSupport } from './FileSystemSupport';

/**
 * 目录处理服务
 */
export class DirectoryHandler {
  private static directoryHandle: FileSystemDirectoryHandle | null = null;

  /**
   * 请求用户选择一个目录来存储小说文件
   */
  static async selectDirectory(): Promise<boolean> {
    try {
      // 首先检查API可用性
      if (!FileSystemSupport.isSupported()) {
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
      FileSystemSupport.saveDirectoryPermissionState(true);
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
    if (!FileSystemSupport.isSupported()) {
      return false;
    }

    if (!this.directoryHandle) {
      const granted = FileSystemSupport.getDirectoryPermissionState();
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
      FileSystemSupport.saveDirectoryPermissionState(false);
      return false;
    }
  }

  /**
   * 获取目录句柄
   */
  static getDirectoryHandle(): FileSystemDirectoryHandle | null {
    return this.directoryHandle;
  }
}
