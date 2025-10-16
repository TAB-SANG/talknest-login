import { ChapterOutlineFile } from '@/types/outline';
import { UnifiedCloudService } from './UnifiedCloudService';

export class CloudChapterOutlineService {
  private userId: string;
  private cloudService: UnifiedCloudService;

  constructor(userId: string) {
    this.userId = userId;
    this.cloudService = new UnifiedCloudService(userId);
  }

  /**
   * 保存章纲文件到云端
   */
  async saveToCloud(file: ChapterOutlineFile): Promise<boolean> {
    try {
      console.log('保存章纲文件到云端:', file.name);
      
      // 准备章纲文件数据
      const chapterOutlineData = {
        name: file.name,
        type: 'chapter' as const,
        subtype: 'generated' as const,
        content: {
          id: file.id,
          name: file.name,
          sourceOutlineId: file.sourceOutlineId,
          sourceOutlineName: file.sourceOutlineName,
          chapters: file.chapters,
          totalChapters: file.totalChapters,
          currentBatch: file.currentBatch,
          textContent: file.textContent,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt
        },
        size: JSON.stringify(file).length
      };

      const success = await this.cloudService.uploadFile(chapterOutlineData);
      
      if (success) {
        console.log('保存章纲文件到云端成功');
      } else {
        console.error('保存章纲文件到云端失败');
      }
      
      return success;
    } catch (error) {
      console.error('保存章纲文件到云端异常:', error);
      return false;
    }
  }

  /**
   * 从云端加载章纲文件
   */
  async loadFromCloud(): Promise<ChapterOutlineFile[]> {
    try {
      console.log('从云端加载章纲文件');
      
      const cloudFiles = await this.cloudService.loadAllFiles();
      
      // 过滤出章纲文件并转换格式
      const chapterOutlineFiles: ChapterOutlineFile[] = cloudFiles
        .filter(file => file.type === 'chapter' && file.subtype === 'generated')
        .map(file => {
          const content = file.content as any;
          return {
            id: `cloud-${file.id}`,
            name: file.name,
            sourceOutlineId: content.sourceOutlineId,
            sourceOutlineName: content.sourceOutlineName,
            chapters: content.chapters || [],
            totalChapters: content.totalChapters || 0,
            currentBatch: content.currentBatch || 0,
            textContent: content.textContent || '',
            createdAt: file.createdAt,
            updatedAt: file.updatedAt,
            isCloudFile: true
          };
        });
      
      console.log('从云端加载章纲文件:', chapterOutlineFiles.length, '个');
      return chapterOutlineFiles;
    } catch (error) {
      console.error('从云端加载章纲文件异常:', error);
      return [];
    }
  }

  /**
   * 删除云端章纲文件
   */
  async deleteFromCloud(fileId: string): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const success = await this.cloudService.deleteFile(dbId);
      
      if (success) {
        console.log('删除云端章纲文件成功');
      } else {
        console.error('删除云端章纲文件失败');
      }
      
      return success;
    } catch (error) {
      console.error('删除云端章纲文件异常:', error);
      return false;
    }
  }

  /**
   * 更新云端章纲文件
   */
  async updateCloudFile(fileId: string, file: ChapterOutlineFile): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const updateData = {
        name: file.name,
        content: {
          id: file.id,
          name: file.name,
          sourceOutlineId: file.sourceOutlineId,
          sourceOutlineName: file.sourceOutlineName,
          chapters: file.chapters,
          totalChapters: file.totalChapters,
          currentBatch: file.currentBatch,
          textContent: file.textContent,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt
        },
        size: JSON.stringify(file).length
      };
      
      const success = await this.cloudService.updateFile(dbId, updateData);
      
      if (success) {
        console.log('更新云端章纲文件成功');
      } else {
        console.error('更新云端章纲文件失败');
      }
      
      return success;
    } catch (error) {
      console.error('更新云端章纲文件异常:', error);
      return false;
    }
  }

  /**
   * 批量同步本地文件到云端
   */
  async syncAllToCloud(localFiles: ChapterOutlineFile[]): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const file of localFiles) {
      if (!file.isCloudFile) { // 只同步本地文件
        const result = await this.saveToCloud(file);
        if (result) {
          success++;
        } else {
          failed++;
        }
      }
    }

    return { success, failed };
  }
}