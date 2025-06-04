
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CloudFile {
  id: string;
  name: string;
  type: 'novel' | 'settings' | 'outline' | 'tags';
  subtype?: 'chapter' | 'summary' | 'prompt' | 'context' | 'rules' | 'generated';
  content: any;
  size: number;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export class UnifiedCloudService {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * 上传文件到云端
   */
  async uploadFile(file: Omit<CloudFile, 'id' | 'createdAt' | 'updatedAt' | 'userId'>): Promise<boolean> {
    try {
      console.log('上传文件到云端:', file.name, file.type);
      
      const { data, error } = await supabase
        .from('cloud_files')
        .insert({
          name: file.name,
          type: file.type,
          subtype: file.subtype,
          content: file.content,
          size: file.size,
          user_id: this.userId
        });

      if (error) {
        console.error('上传失败:', error);
        return false;
      }

      console.log('上传成功');
      return true;
    } catch (error) {
      console.error('上传异常:', error);
      return false;
    }
  }

  /**
   * 从云端加载所有文件
   */
  async loadAllFiles(): Promise<CloudFile[]> {
    try {
      const { data, error } = await supabase
        .from('cloud_files')
        .select('*')
        .eq('user_id', this.userId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('加载失败:', error);
        return [];
      }

      return (data || []).map(item => ({
        id: item.id,
        name: item.name,
        type: item.type,
        subtype: item.subtype,
        content: item.content,
        size: item.size,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        userId: item.user_id
      }));
    } catch (error) {
      console.error('加载异常:', error);
      return [];
    }
  }

  /**
   * 删除云端文件
   */
  async deleteFile(fileId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('cloud_files')
        .delete()
        .eq('id', fileId)
        .eq('user_id', this.userId);

      if (error) {
        console.error('删除失败:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('删除异常:', error);
      return false;
    }
  }

  /**
   * 更新云端文件
   */
  async updateFile(fileId: string, updates: Partial<CloudFile>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('cloud_files')
        .update({
          name: updates.name,
          content: updates.content,
          size: updates.size,
          updated_at: new Date().toISOString()
        })
        .eq('id', fileId)
        .eq('user_id', this.userId);

      if (error) {
        console.error('更新失败:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('更新异常:', error);
      return false;
    }
  }
}
