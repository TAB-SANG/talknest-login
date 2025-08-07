import { supabase } from '@/integrations/supabase/client';
import { ChapterOutlineFile } from '@/types/outline';

export class CloudChapterOutlineService {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * 保存章纲文件到云端
   */
  async saveToCloud(file: ChapterOutlineFile): Promise<boolean> {
    try {
      console.log('保存章纲文件到云端:', file.name);
      
      // 检查是否已存在同名文件
      const { data: existing } = await supabase
        .from('novels')
        .select('id')
        .eq('user_id', this.userId)
        .eq('title', file.name)
        .not('outline', 'is', null)
        .maybeSingle();

      // 准备要保存的数据
      const saveData = {
        title: file.name,
        description: `章纲文件 - ${file.name}`,
        outline: {
          ...file,
          type: 'chapter_outline'
        } as any,
        user_id: this.userId,
        updated_at: new Date().toISOString()
      };

      if (existing) {
        // 更新现有文件
        const { error } = await supabase
          .from('novels')
          .update(saveData)
          .eq('id', existing.id);

        if (error) {
          console.error('更新云端章纲文件失败:', error);
          return false;
        }
      } else {
        // 创建新文件
        const { error } = await supabase
          .from('novels')
          .insert(saveData);

        if (error) {
          console.error('保存章纲文件到云端失败:', error);
          return false;
        }
      }
      
      console.log('保存章纲文件到云端成功');
      return true;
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
      
      const { data, error } = await supabase
        .from('novels')
        .select('id, title, outline, description, created_at, updated_at')
        .eq('user_id', this.userId)
        .not('outline', 'is', null)
        .order('updated_at', { ascending: false });
      
      if (error) {
        console.error('从云端加载章纲文件失败:', error);
        return [];
      }
      
      const cloudFiles: ChapterOutlineFile[] = data
        .filter(item => item.outline !== null && (item.outline as any)?.type === 'chapter_outline')
        .map(item => {
          const chapterOutline = item.outline as any;
          return {
            id: `cloud-${item.id}`,
            name: item.title,
            sourceOutlineId: chapterOutline.sourceOutlineId,
            sourceOutlineName: chapterOutline.sourceOutlineName,
            chapters: chapterOutline.chapters || [],
            totalChapters: chapterOutline.totalChapters || 0,
            currentBatch: chapterOutline.currentBatch || 0,
            textContent: chapterOutline.textContent || '',
            createdAt: item.created_at,
            updatedAt: item.updated_at,
            isCloudFile: true
          };
        });
      
      console.log('从云端加载章纲文件:', cloudFiles.length, '个');
      return cloudFiles;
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
      
      const { error } = await supabase
        .from('novels')
        .update({
          outline: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', dbId)
        .eq('user_id', this.userId);
      
      if (error) {
        console.error('删除云端章纲文件失败:', error);
        return false;
      }
      
      console.log('删除云端章纲文件成功');
      return true;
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
      
      const { error } = await supabase
        .from('novels')
        .update({
          title: file.name,
          outline: {
            ...file,
            type: 'chapter_outline'
          } as any,
          updated_at: new Date().toISOString()
        })
        .eq('id', dbId)
        .eq('user_id', this.userId);
      
      if (error) {
        console.error('更新云端章纲文件失败:', error);
        return false;
      }
      
      console.log('更新云端章纲文件成功');
      return true;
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