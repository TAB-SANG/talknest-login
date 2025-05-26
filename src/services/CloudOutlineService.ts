
import { supabase } from '@/integrations/supabase/client';
import { OutlineFile, OutlineRule } from '@/types/outline';

/**
 * 云端大纲文件服务类
 * 负责将大纲文件同步到云端数据库
 */
export class CloudOutlineService {
  /**
   * 保存大纲文件到云端
   */
  static async saveToCloud(file: OutlineFile, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('novels')
        .upsert({
          id: file.id,
          user_id: userId,
          title: file.name,
          outline: file.rules,
          // 如果是生成的大纲内容，保存到description字段
          description: file.isGeneratedOutline ? file.outlineContent : null,
          created_at: file.createdAt,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error('保存到云端失败:', error);
        return false;
      }

      console.log('大纲文件已保存到云端:', file.name);
      return true;
    } catch (error) {
      console.error('云端保存异常:', error);
      return false;
    }
  }

  /**
   * 从云端加载大纲文件
   */
  static async loadFromCloud(userId: string): Promise<OutlineFile[]> {
    try {
      const { data, error } = await supabase
        .from('novels')
        .select('*')
        .eq('user_id', userId)
        .not('outline', 'is', null);

      if (error) {
        console.error('从云端加载失败:', error);
        return [];
      }

      const cloudFiles: OutlineFile[] = data.map(item => ({
        id: item.id,
        name: item.title,
        rules: (item.outline as OutlineRule[]) || [],
        createdAt: item.created_at,
        isGeneratedOutline: !!item.description,
        outlineContent: item.description || undefined
      }));

      console.log('从云端加载大纲文件:', cloudFiles.length, '个');
      return cloudFiles;
    } catch (error) {
      console.error('云端加载异常:', error);
      return [];
    }
  }

  /**
   * 删除云端大纲文件
   */
  static async deleteFromCloud(fileId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('novels')
        .delete()
        .eq('id', fileId)
        .eq('user_id', userId);

      if (error) {
        console.error('从云端删除失败:', error);
        return false;
      }

      console.log('已从云端删除大纲文件:', fileId);
      return true;
    } catch (error) {
      console.error('云端删除异常:', error);
      return false;
    }
  }

  /**
   * 同步本地文件到云端
   */
  static async syncLocalToCloud(localFiles: OutlineFile[], userId: string): Promise<void> {
    try {
      for (const file of localFiles) {
        await this.saveToCloud(file, userId);
      }
      console.log('本地文件已同步到云端');
    } catch (error) {
      console.error('同步到云端失败:', error);
    }
  }

  /**
   * 合并本地和云端文件（去重）
   */
  static mergeLocalAndCloudFiles(localFiles: OutlineFile[], cloudFiles: OutlineFile[]): OutlineFile[] {
    const fileMap = new Map<string, OutlineFile>();
    
    // 先添加本地文件
    localFiles.forEach(file => {
      fileMap.set(file.id, file);
    });
    
    // 再添加云端文件（如果本地没有）
    cloudFiles.forEach(file => {
      if (!fileMap.has(file.id)) {
        fileMap.set(file.id, file);
      }
    });
    
    return Array.from(fileMap.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}
