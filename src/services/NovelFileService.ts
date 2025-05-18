
import { Novel } from '@/types/novel';
import { FileSystemSupport } from './file/FileSystemSupport';
import { DirectoryHandler } from './file/DirectoryHandler';
import { NovelFileOperations } from './file/NovelFileOperations';
import { NovelImportExport } from './file/NovelImportExport';

/**
 * 小说文件服务 - 门面模式
 */
export class NovelFileService {
  /**
   * 检查浏览器是否支持File System Access API
   */
  static isSupported(): boolean {
    return FileSystemSupport.isSupported();
  }

  /**
   * 请求用户选择一个目录来存储小说文件
   */
  static async selectDirectory(): Promise<boolean> {
    return DirectoryHandler.selectDirectory();
  }

  /**
   * 检查是否已经获取了目录访问权限
   */
  static async checkPermission(): Promise<boolean> {
    return DirectoryHandler.checkPermission();
  }

  /**
   * 保存小说到文件
   */
  static async saveNovel(novel: Novel): Promise<boolean> {
    return NovelFileOperations.saveNovel(novel);
  }

  /**
   * 从文件加载所有小说
   */
  static async loadAllNovels(): Promise<Novel[]> {
    return NovelFileOperations.loadAllNovels();
  }

  /**
   * 删除小说文件
   */
  static async deleteNovel(novelId: string): Promise<boolean> {
    return NovelFileOperations.deleteNovel(novelId);
  }

  /**
   * 导出所有小说到单个文件
   */
  static async exportAllNovels(novels: Novel[]): Promise<boolean> {
    return NovelImportExport.exportAllNovels(novels);
  }

  /**
   * 导入小说数据
   */
  static async importNovels(): Promise<Novel[] | null> {
    return NovelImportExport.importNovels();
  }
}
