
import { supabase } from '@/integrations/supabase/client';
import { OutlineFile, OutlineRule } from '@/types/outline';

export class CloudOutlineService {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * 保存大纲文件到云端
   */
  async saveToCloud(file: OutlineFile): Promise<boolean> {
    try {
      console.log('保存大纲文件到云端:', file.name);
      
      // 检查是否已存在同名文件
      const { data: existing } = await supabase
        .from('novels')
        .select('id')
        .eq('user_id', this.userId)
        .eq('title', file.name)
        .not('outline', 'is', null)
        .maybeSingle();

      // 准备要保存的数据，使用 description 字段存储大纲内容
      const saveData = {
        title: file.name,
        description: file.isGeneratedOutline 
          ? (file.outlineContent || file.content || `生成的大纲 - ${file.name}`)
          : `大纲规则文件 - ${file.name}`,
        outline: file.rules as any,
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
          console.error('更新云端文件失败:', error);
          return false;
        }
      } else {
        // 创建新文件
        const { error } = await supabase
          .from('novels')
          .insert(saveData);

        if (error) {
          console.error('保存到云端失败:', error);
          return false;
        }
      }
      
      console.log('保存到云端成功');
      return true;
    } catch (error) {
      console.error('保存到云端异常:', error);
      return false;
    }
  }

  /**
   * 从云端加载大纲文件
   */
  async loadFromCloud(): Promise<OutlineFile[]> {
    try {
      console.log('从云端加载大纲文件');
      
      const { data, error } = await supabase
        .from('novels')
        .select('id, title, outline, description, created_at, updated_at')
        .eq('user_id', this.userId)
        .not('outline', 'is', null)
        .order('updated_at', { ascending: false });
      
      if (error) {
        console.error('从云端加载失败:', error);
        return [];
      }
      
      const cloudFiles: OutlineFile[] = data
        .filter(item => item.outline !== null)
        .map(item => {
          // 判断是否为生成的大纲
          const isGeneratedOutline = item.description?.includes('生成的大纲') || false;
          
          return {
            id: `cloud-${item.id}`,
            name: item.title,
            rules: (item.outline as any) as OutlineRule[] || [],
            createdAt: item.created_at,
            isCloudFile: true,
            isGeneratedOutline: isGeneratedOutline,
            // 从 description 字段恢复大纲内容
            outlineContent: isGeneratedOutline ? item.description || '' : '',
            content: isGeneratedOutline ? item.description || '' : ''
          };
        });
      
      console.log('从云端加载大纲文件:', cloudFiles.length, '个');
      return cloudFiles;
    } catch (error) {
      console.error('从云端加载异常:', error);
      return [];
    }
  }

  /**
   * 删除云端大纲文件
   */
  async deleteFromCloud(fileId: string): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const { error } = await supabase
        .from('novels')
        .delete()
        .eq('id', dbId)
        .eq('user_id', this.userId);
      
      if (error) {
        console.error('删除云端文件失败:', error);
        return false;
      }
      
      console.log('删除云端文件成功');
      return true;
    } catch (error) {
      console.error('删除云端文件异常:', error);
      return false;
    }
  }

  /**
   * 更新云端大纲文件
   */
  async updateCloudFile(fileId: string, name: string, rules: OutlineRule[]): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const { error } = await supabase
        .from('novels')
        .update({
          title: name,
          outline: rules as any,
          updated_at: new Date().toISOString()
        })
        .eq('id', dbId)
        .eq('user_id', this.userId);
      
      if (error) {
        console.error('更新云端文件失败:', error);
        return false;
      }
      
      console.log('更新云端文件成功');
      return true;
    } catch (error) {
      console.error('更新云端文件异常:', error);
      return false;
    }
  }

  /**
   * 批量同步本地文件到云端
   */
  async syncAllToCloud(localFiles: OutlineFile[]): Promise<{ success: number; failed: number }> {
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
