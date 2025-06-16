import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule, OutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { supabase } from '@/integrations/supabase/client';
import { useCloudOutline } from './useCloudOutline';

export const useOutlineFiles = () => {
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  // 本地存储的大纲文件
  const [localOutlines, setLocalOutlines] = useState<OutlineFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  // 云端文件 - 只用于显示，不混合到本地列表中
  const [cloudOutlines, setCloudOutlines] = useState<OutlineFile[]>([]);
  
  // 数据库存储的大纲关联
  const [savedNovelOutlines, setSavedNovelOutlines] = useState<{id: string, name: string}[]>([]);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  
  // 导出对话框状态
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState('outline-rules.json');

  // 云存储钩子
  const { 
    isCloudLoading, 
    isSyncing, 
    uploadToCloud: cloudUpload, 
    loadFromCloud, 
    deleteFromCloud, 
    smartSync: cloudSmartSync,
    isLoggedIn 
  } = useCloudOutline();

  // 加载本地大纲文件
  useEffect(() => {
    loadLocalOutlines();
  }, []);

  // 自动加载云端文件（如果用户已登录）
  useEffect(() => {
    if (isLoggedIn) {
      loadCloudOutlines();
    }
  }, [isLoggedIn]);

  // 加载本地大纲文件
  const loadLocalOutlines = () => {
    try {
      const files = OutlineFileService.getSortedFiles();
      // 确保所有本地文件都标记为非云端文件
      const localFiles = files.map(file => ({
        ...file,
        isCloudFile: false
      }));
      setLocalOutlines(localFiles);
      console.log('加载本地大纲文件:', localFiles.length, '个');
    } catch (error) {
      console.error('加载本地文件失败:', error);
      toast.error('加载本地文件失败');
    }
  };

  // 加载云端大纲文件
  const loadCloudOutlines = async () => {
    try {
      const cloudFiles = await loadFromCloud();
      // 确保所有云端文件都标记为云端文件
      const markedCloudFiles = cloudFiles.map(file => ({
        ...file,
        isCloudFile: true
      }));
      setCloudOutlines(markedCloudFiles);
    } catch (error) {
      console.error('加载云端文件失败:', error);
      setCloudOutlines([]);
    }
  };

  // 获取所有文件（本地 + 云端）- 但只在需要展示云端文件时使用
  const getAllOutlines = (): OutlineFile[] => {
    // 默认只返回本地文件，除非特别需要展示云端文件
    return localOutlines;
  };

  // 加载已保存到小说的大纲规则
  const loadSavedNovelOutlines = async (userId: string | undefined) => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('novels')
        .select('id, title, outline')
        .eq('user_id', userId)
        .not('outline', 'is', null);
      
      if (error) throw error;
      
      const outlines = data
        .filter(item => item.outline !== null)
        .map(item => ({
          id: item.id,
          name: item.title
        }));
      
      setSavedNovelOutlines(outlines);
    } catch (error) {
      console.error('加载大纲失败:', error);
      toast.error('无法加载已保存的大纲');
    }
  };

  // 从本地文件加载大纲规则
  const loadRulesFromLocalFile = (id: string, setRules: (rules: OutlineRule[]) => void) => {
    try {
      const file = OutlineFileService.getFileById(id);
      if (file) {
        setRules(file.rules);
        setFileName(file.name);
        setSelectedFileId(id);
        setSelectedNovelId(null);
        toast.success('大纲规则已从本地加载');
        return true;
      }
      return false;
    } catch (error) {
      console.error('从本地文件加载规则失败:', error);
      toast.error('加载本地文件失败');
      return false;
    }
  };

  // 从云端文件加载大纲规则 - 不再需要，因为云端文件应该先加载到本地
  const loadRulesFromCloudFile = (id: string, setRules: (rules: OutlineRule[]) => void) => {
    try {
      const file = cloudOutlines.find(f => f.id === id);
      if (file) {
        setRules(file.rules);
        setFileName(file.name);
        setSelectedFileId(id);
        setSelectedNovelId(null);
        toast.success('大纲规则已从云端加载');
        return true;
      }
      return false;
    } catch (error) {
      console.error('从云端文件加载规则失败:', error);
      toast.error('加载云端文件失败');
      return false;
    }
  };

  // 从小说加载大纲规则
  const loadRulesFromNovel = async (
    novelId: string, 
    setRules: (rules: OutlineRule[]) => void, 
    userId: string | undefined
  ) => {
    if (!userId) return false;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('novels')
        .select('outline')
        .eq('id', novelId)
        .single();
      
      if (error) throw error;
      
      if (data && data.outline) {
        const outlineRules = data.outline as unknown as OutlineRule[];
        
        const updatedRules: OutlineRule[] = outlineRules.map(rule => ({
          id: rule.id || crypto.randomUUID(), // 确保有 id
          rule_name: rule.rule_name,
          parameters: rule.parameters,
          explanation: rule.explanation,
          purpose: rule.purpose || '',
          content: rule.content || '',
          chapter_cycle: rule.chapter_cycle || '',
          placement: rule.placement || '',
          reader_attraction: rule.reader_attraction || '',
          novel_types: rule.novel_types || ''
        }));
        
        setRules(updatedRules);
        setSelectedNovelId(novelId);
        setSelectedFileId(null);
        setFileName('');
        toast.success('大纲规则已从小说加载');
        return true;
      } else {
        toast.warning('该小说没有大纲规则');
      }
    } catch (error) {
      console.error('加载大纲规则失败:', error);
      toast.error('无法加载大纲规则');
    } finally {
      setLoading(false);
    }
    return false;
  };

  // 删除本地文件
  const deleteLocalFile = (id: string) => {
    try {
      const success = OutlineFileService.deleteFile(id);
      if (success) {
        toast.success('文件已删除');
        loadLocalOutlines(); // 重新加载本地文件列表
        
        if (id === selectedFileId) {
          setFileName('');
          setSelectedFileId(null);
        }
        return true;
      } else {
        toast.error('删除失败');
        return false;
      }
    } catch (error) {
      console.error('删除本地文件失败:', error);
      toast.error('删除失败');
      return false;
    }
  };

  // 删除云端文件
  const deleteCloudFile = async (id: string): Promise<void> => {
    try {
      const success = await deleteFromCloud(id);
      if (success) {
        await loadCloudOutlines(); // 刷新云端文件列表
        
        if (id === selectedFileId) {
          setFileName('');
          setSelectedFileId(null);
        }
      }
    } catch (error) {
      console.error('删除云端文件失败:', error);
    }
  };

  // 重命名本地文件
  const renameLocalFile = (id: string, newName: string) => {
    try {
      const success = OutlineFileService.renameFile(id, newName);
      if (success) {
        toast.success('文件已重命名');
        loadLocalOutlines(); // 重新加载本地文件列表
        
        if (id === selectedFileId) {
          setFileName(newName);
        }
        return true;
      } else {
        toast.error('重命名失败');
        return false;
      }
    } catch (error) {
      console.error('重命名文件失败:', error);
      toast.error('重命名失败');
      return false;
    }
  };

  // 导出规则
  const exportRules = (rules: OutlineRule[]) => {
    if (rules.length === 0) {
      toast.error('没有可导出的规则');
      return;
    }
    
    try {
      const dataStr = JSON.stringify(rules, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const a = document.createElement('a');
      a.setAttribute('href', dataUri);
      a.setAttribute('download', exportFileName);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      setExportDialogOpen(false);
      toast.success('文件导出成功');
    } catch (error) {
      console.error('导出文件失败:', error);
      toast.error('导出失败');
    }
  };

  // 保存生成的大纲 - 确保保存为本地文件
  const saveGeneratedOutline = async (title: string, content: string) => {
    if (!content) {
      toast.error('没有可保存的大纲内容');
      return false;
    }
    
    try {
      const savedFile = OutlineFileService.saveGeneratedOutlineText(title, content);
      
      if (savedFile) {
        toast.success('大纲已保存到文件库');
        loadLocalOutlines(); // 重新加载本地文件列表
        
        // 如果用户已登录，尝试自动上传到云端
        if (isLoggedIn) {
          setTimeout(async () => {
            try {
              const success = await cloudUpload(savedFile);
              if (success) {
                await loadCloudOutlines(); // 刷新云端文件列表
              }
            } catch (error) {
              console.error('自动上传到云端失败:', error);
            }
          }, 1000);
        }
        
        return true;
      } else {
        toast.error('保存大纲失败');
        return false;
      }
    } catch (error) {
      console.error('保存生成的大纲失败:', error);
      toast.error('保存失败');
      return false;
    }
  };

  // 上传到云端
  const uploadToCloud = async (file: OutlineFile): Promise<void> => {
    try {
      const success = await cloudUpload(file);
      if (success) {
        await loadCloudOutlines(); // 刷新云端文件列表
      }
    } catch (error) {
      console.error('上传到云端失败:', error);
    }
  };

  // 上传当前规则到云端（根据当前规则和文件名创建新文件）
  const uploadCurrentRules = async (rules: OutlineRule[]): Promise<void> => {
    if (!isLoggedIn) {
      toast.error('请先登录');
      return;
    }

    if (rules.length === 0) {
      toast.error('没有可上传的规则');
      return;
    }

    if (!fileName) {
      toast.error('请先选择或创建一个大纲文件');
      return;
    }

    try {
      // 创建临时文件对象用于上传
      const tempFile: OutlineFile = {
        id: `temp-${Date.now()}`,
        name: fileName,
        rules: rules,
        createdAt: new Date().toISOString(),
        isCloudFile: false // 这是从本地上传的
      };

      const success = await cloudUpload(tempFile);
      if (success) {
        await loadCloudOutlines(); // 刷新云端文件列表
      }
    } catch (error) {
      console.error('上传当前规则失败:', error);
      toast.error('上传失败');
    }
  };

  // 智能同步
  const autoSyncToCloud = async (): Promise<void> => {
    try {
      const success = await cloudSmartSync(localOutlines);
      if (success) {
        await loadCloudOutlines(); // 刷新云端文件列表
      }
    } catch (error) {
      console.error('智能同步失败:', error);
    }
  };

  return {
    fileName,
    setFileName,
    loading,
    setLoading,
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    exportDialogOpen,
    setExportDialogOpen,
    exportFileName,
    setExportFileName,
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    getAllOutlines,
    loadLocalOutlines,
    loadCloudOutlines,
    loadSavedNovelOutlines,
    loadRulesFromLocalFile,
    loadRulesFromCloudFile,
    loadRulesFromNovel,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    exportRules,
    saveGeneratedOutline,
    uploadToCloud,
    uploadCurrentRules,
    autoSyncToCloud
  };
};
