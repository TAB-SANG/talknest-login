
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
      
      // 检查存储空间是否充足
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('storage_used, storage_quota')
        .eq('id', this.userId)
        .single();
      
      if (profileError) {
        console.error('获取存储配额失败:', profileError);
        toast.error('获取存储配额失败');
        return false;
      }
      
      const storageUsed = profile.storage_used || 0;
      const storageQuota = profile.storage_quota || 1048576; // 默认1MB
      
      if (storageUsed + file.size > storageQuota) {
        const usedMB = (storageUsed / 1048576).toFixed(2);
        const quotaMB = (storageQuota / 1048576).toFixed(2);
        toast.error(`存储空间不足！已用 ${usedMB}MB / ${quotaMB}MB，请升级会员或删除部分文件`);
        return false;
      }
      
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

      // 更新存储使用量
      await supabase
        .from('profiles')
        .update({
          storage_used: storageUsed + file.size,
          updated_at: new Date().toISOString()
        })
        .eq('id', this.userId);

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
      // 先获取文件大小
      const { data: file, error: fetchError } = await supabase
        .from('cloud_files' as any)
        .select('size')
        .eq('id', fileId)
        .eq('user_id', this.userId)
        .single();

      if (fetchError || !file) {
        console.error('获取文件信息失败:', fetchError);
        return false;
      }

      const fileSize = (file as any).size || 0;

      const { error } = await supabase
        .from('cloud_files' as any)
        .delete()
        .eq('id', fileId)
        .eq('user_id', this.userId);

      if (error) {
        console.error('删除失败:', error);
        return false;
      }

      // 更新存储使用量（减少）
      const { data: profile } = await supabase
        .from('profiles')
        .select('storage_used')
        .eq('id', this.userId)
        .single();

      if (profile) {
        await supabase
          .from('profiles')
          .update({
            storage_used: Math.max(0, (profile.storage_used || 0) - fileSize),
            updated_at: new Date().toISOString()
          })
          .eq('id', this.userId);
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
