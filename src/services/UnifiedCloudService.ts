
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CloudFile {
  id: string;
  name: string;
  type: 'novel' | 'settings' | 'outline' | 'detailed' | 'chapter' | 'material' | 'summary' | 'imitation' | 'tags';
  subtype?: 'rules' | 'generated' | 'original' | 'complete';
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
   * 检查是否存在同名文件
   */
  async checkDuplicateFile(name: string, type: string, subtype?: string): Promise<CloudFile | null> {
    try {
      let query = supabase
        .from('cloud_files' as any)
        .select('*')
        .eq('user_id', this.userId)
        .eq('name', name)
        .eq('type', type);
      
      if (subtype) {
        query = query.eq('subtype', subtype);
      }
      
      const { data, error } = await query.maybeSingle();
      
      if (error || !data) {
        return null;
      }
      
      return {
        id: (data as any).id,
        name: (data as any).name,
        type: (data as any).type,
        subtype: (data as any).subtype,
        content: (data as any).content,
        size: (data as any).size,
        createdAt: (data as any).created_at,
        updatedAt: (data as any).updated_at,
        userId: (data as any).user_id
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * 生成副本文件名
   */
  generateCopyName(originalName: string, existingNames: string[]): string {
    let counter = 1;
    let newName = `${originalName}_${counter}`;
    
    while (existingNames.includes(newName)) {
      counter++;
      newName = `${originalName}_${counter}`;
    }
    
    return newName;
  }

  /**
   * 上传文件到云端
   */
  async uploadFile(file: Omit<CloudFile, 'id' | 'createdAt' | 'updatedAt' | 'userId'>): Promise<boolean> {
    try {
      console.log('上传文件到云端:', file.name, file.type);
      
      const { data, error } = await supabase
        .from('cloud_files' as any)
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
        .from('cloud_files' as any)
        .select('*')
        .eq('user_id', this.userId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('加载失败:', error);
        return [];
      }

      return (data || []).map((item: any) => ({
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
        .from('cloud_files' as any)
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
        .from('cloud_files' as any)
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
