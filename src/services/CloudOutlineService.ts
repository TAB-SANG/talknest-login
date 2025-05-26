
import { supabase } from '@/integrations/supabase/client';
import { OutlineFile, OutlineRule } from '@/types/outline';

export class CloudOutlineService {
  /**
   * 保存大纲文件到云端
   */
  static async saveToCloud(file: OutlineFile, userId: string): Promise<boolean> {
    try {
      console.log('保存大纲文件到云端:', file.name);
      
      const { data, error } = await supabase
        .from('novels')
        .insert({
          title: file.name,
          description: `大纲文件 - ${file.name}`,
          outline: file.rules as any, // 类型转换
          user_id: userId
        });
      
      if (error) {
        console.error('保存到云端失败:', error);
        return false;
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
  static async loadFromCloud(userId: string): Promise<OutlineFile[]> {
    try {
      console.log('从云端加载大纲文件');
      
      const { data, error } = await supabase
        .from('novels')
        .select('id, title, outline, created_at')
        .eq('user_id', userId)
        .not('outline', 'is', null);
      
      if (error) {
        console.error('从云端加载失败:', error);
        return [];
      }
      
      const cloudFiles: OutlineFile[] = data
        .filter(item => item.outline !== null)
        .map(item => ({
          id: `cloud-${item.id}`,
          name: item.title,
          rules: (item.outline as any) as OutlineRule[] || [],
          createdAt: item.created_at,
          isCloudFile: true
        }));
      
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
  static async deleteFromCloud(fileId: string): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const { error } = await supabase
        .from('novels')
        .delete()
        .eq('id', dbId);
      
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
  static async updateCloudFile(fileId: string, name: string, rules: OutlineRule[]): Promise<boolean> {
    try {
      // 提取真实的数据库ID
      const dbId = fileId.replace('cloud-', '');
      
      const { error } = await supabase
        .from('novels')
        .update({
          title: name,
          outline: rules as any // 类型转换
        })
        .eq('id', dbId);
      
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
}
