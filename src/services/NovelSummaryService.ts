/**
 * 小说摘要文件管理服务
 * 
 * 负责摘要文件的存储、读取和管理
 * 使用localStorage存储，key格式：novel_summary_{novelId}
 */

import { NovelSummaryFile, ChapterSummary } from '@/types/summary';

const STORAGE_PREFIX = 'novel_summary_';

export class NovelSummaryService {
  /**
   * 获取摘要文件的storage key
   */
  private static getStorageKey(novelId: string): string {
    return `${STORAGE_PREFIX}${novelId}`;
  }

  /**
   * 根据小说ID获取摘要文件
   */
  static getSummaryFile(novelId: string): NovelSummaryFile | null {
    try {
      const key = this.getStorageKey(novelId);
      const data = localStorage.getItem(key);
      
      if (!data) {
        return null;
      }

      return JSON.parse(data) as NovelSummaryFile;
    } catch (error) {
      console.error('读取摘要文件失败:', error);
      return null;
    }
  }

  /**
   * 保存摘要文件
   */
  static saveSummaryFile(summaryFile: NovelSummaryFile): boolean {
    try {
      const key = this.getStorageKey(summaryFile.novelId);
      localStorage.setItem(key, JSON.stringify(summaryFile));
      return true;
    } catch (error) {
      console.error('保存摘要文件失败:', error);
      return false;
    }
  }

  /**
   * 删除摘要文件
   */
  static deleteSummaryFile(novelId: string): boolean {
    try {
      const key = this.getStorageKey(novelId);
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('删除摘要文件失败:', error);
      return false;
    }
  }

  /**
   * 创建新的摘要文件
   */
  static createSummaryFile(
    novelId: string,
    novelName: string,
    totalChapters: number
  ): NovelSummaryFile {
    return {
      id: `summary_${novelId}_${Date.now()}`,
      name: novelName,
      novelId,
      novelName,
      generatedUpToChapter: 0,
      totalChapters,
      lastUpdated: new Date().toISOString(),
      currentSegmentStrategy: Math.floor(totalChapters / 10) * 10,
      segments: []
    };
  }

  /**
   * 更新摘要文件的章节范围和分段
   */
  static updateSummaryFile(
    novelId: string,
    updates: {
      generatedUpToChapter?: number;
      totalChapters?: number;
      currentSegmentStrategy?: number;
      segments?: ChapterSummary[];
    }
  ): NovelSummaryFile | null {
    const summaryFile = this.getSummaryFile(novelId);
    
    if (!summaryFile) {
      return null;
    }

    const updated: NovelSummaryFile = {
      ...summaryFile,
      ...updates,
      lastUpdated: new Date().toISOString()
    };

    this.saveSummaryFile(updated);
    return updated;
  }

  /**
   * 添加单个章节摘要到分段中
   */
  static addChapterSummary(
    novelId: string,
    chapterSummary: ChapterSummary
  ): boolean {
    const summaryFile = this.getSummaryFile(novelId);
    
    if (!summaryFile) {
      return false;
    }

    // 检查是否已存在相同章节范围的摘要
    const existingIndex = summaryFile.segments.findIndex(
      seg => seg.chapterRange === chapterSummary.chapterRange
    );

    if (existingIndex !== -1) {
      // 更新已存在的摘要
      summaryFile.segments[existingIndex] = chapterSummary;
    } else {
      // 添加新摘要
      summaryFile.segments.push(chapterSummary);
    }

    summaryFile.lastUpdated = new Date().toISOString();
    return this.saveSummaryFile(summaryFile);
  }

  /**
   * 批量更新分段摘要
   */
  static updateSegments(
    novelId: string,
    segments: ChapterSummary[]
  ): boolean {
    const summaryFile = this.getSummaryFile(novelId);
    
    if (!summaryFile) {
      return false;
    }

    summaryFile.segments = segments;
    summaryFile.lastUpdated = new Date().toISOString();
    return this.saveSummaryFile(summaryFile);
  }

  /**
   * 获取所有摘要文件列表
   */
  static getAllSummaryFiles(): NovelSummaryFile[] {
    const summaryFiles: NovelSummaryFile[] = [];

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        
        if (key && key.startsWith(STORAGE_PREFIX)) {
          const data = localStorage.getItem(key);
          
          if (data) {
            summaryFiles.push(JSON.parse(data));
          }
        }
      }
    } catch (error) {
      console.error('读取所有摘要文件失败:', error);
    }

    return summaryFiles;
  }

  /**
   * 根据小说名称查找摘要文件
   */
  static findSummaryByNovelName(novelName: string): NovelSummaryFile | null {
    const allFiles = this.getAllSummaryFiles();
    return allFiles.find(file => file.novelName === novelName) || null;
  }

  /**
   * 检查摘要是否需要更新
   * @returns { needsUpdate: boolean, missingChapters: number }
   */
  static checkUpdateNeeded(
    novelId: string,
    currentTotalChapters: number
  ): { needsUpdate: boolean; missingChapters: number } {
    const summaryFile = this.getSummaryFile(novelId);

    if (!summaryFile) {
      return {
        needsUpdate: true,
        missingChapters: currentTotalChapters
      };
    }

    const missingChapters = currentTotalChapters - summaryFile.generatedUpToChapter;

    return {
      needsUpdate: missingChapters > 0,
      missingChapters: Math.max(0, missingChapters)
    };
  }

  /**
   * 清理所有摘要文件（用于调试）
   */
  static clearAllSummaries(): void {
    const keys: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        keys.push(key);
      }
    }

    keys.forEach(key => localStorage.removeItem(key));
    console.log(`清理了 ${keys.length} 个摘要文件`);
  }
}
