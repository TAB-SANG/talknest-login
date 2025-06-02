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
  
  // 云端文件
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
    syncAllToCloud: cloudSyncAll,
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

  // 自动同步功能：当用户登录且有本地文件时，自动上传到云端
  useEffect(() => {
    if (isLoggedIn && localOutlines.length > 0) {
      // 延迟一段时间后自动同步，避免频繁操作
      const syncTimer = setTimeout(() => {
        autoSyncToCloud();
      }, 2000);
      
      return () => clearTimeout(syncTimer);
    }
  }, [isLoggedIn, localOutlines]);

  // 自动同步到云端
  const autoSyncToCloud = async () => {
    if (!isLoggedIn || localOutlines.length === 0) return;
    
    try {
      console.log('开始自动同步本地大纲文件到云端...');
      
      // 获取云端文件列表以避免重复上传
      const cloudFiles = await loadFromCloud();
      const cloudFileNames = cloudFiles.map(f => f.name);
      
      // 筛选出需要上传的本地文件（云端不存在的）
      const filesToUpload = localOutlines.filter(localFile => 
        !cloudFileNames.includes(localFile.name)
      );
      
      if (filesToUpload.length > 0) {
        console.log(`发现 ${filesToUpload.length} 个新的本地文件需要同步到云端`);
        
        let successCount = 0;
        for (const file of filesToUpload) {
          const success = await cloudUpload(file);
          if (success) {
            successCount++;
          }
        }
        
        if (successCount > 0) {
          toast.success(`已自动同步 ${successCount} 个文件到云端`);
          await loadCloudOutlines(); // 刷新云端文件列表
        }
      }
    } catch (error) {
      console.error('自动同步失败:', error);
    }
  };

  // 加载本地大纲文件
  const loadLocalOutlines = () => {
    const files = OutlineFileService.getSortedFiles();
    setLocalOutlines(files);
    console.log('加载本地大纲文件:', files.length, '个');
  };

  // 加载云端大纲文件
  const loadCloudOutlines = async () => {
    const cloudFiles = await loadFromCloud();
    setCloudOutlines(cloudFiles);
  };

  // 获取所有文件（本地 + 云端）
  const getAllOutlines = (): OutlineFile[] => {
    return [...localOutlines, ...cloudOutlines];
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
  };

  // 从云端文件加载大纲规则
  const loadRulesFromCloudFile = (id: string, setRules: (rules: OutlineRule[]) => void) => {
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
        
        const updatedRules = outlineRules.map(rule => ({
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
    const success = OutlineFileService.deleteFile(id);
    if (success) {
      toast.success('文件已删除');
      loadLocalOutlines();
      
      if (id === selectedFileId) {
        setFileName('');
        setSelectedFileId(null);
      }
      return true;
    } else {
      toast.error('删除失败');
      return false;
    }
  };

  // 删除云端文件 - 修复返回类型为 Promise<void>
  const deleteCloudFile = async (id: string): Promise<void> => {
    const success = await deleteFromCloud(id);
    if (success) {
      await loadCloudOutlines(); // 刷新云端文件列表
      
      if (id === selectedFileId) {
        setFileName('');
        setSelectedFileId(null);
      }
    }
  };

  // 重命名本地文件
  const renameLocalFile = (id: string, newName: string) => {
    const success = OutlineFileService.renameFile(id, newName);
    if (success) {
      toast.success('文件已重命名');
      loadLocalOutlines();
      
      if (id === selectedFileId) {
        setFileName(newName);
      }
      return true;
    } else {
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
    
    const dataStr = JSON.stringify(rules, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const a = document.createElement('a');
    a.setAttribute('href', dataUri);
    a.setAttribute('download', exportFileName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    setExportDialogOpen(false);
  };

  // 保存生成的大纲 - 增强版，支持自动上传到云端
  const saveGeneratedOutline = async (title: string, content: string) => {
    if (!content) {
      toast.error('没有可保存的大纲内容');
      return false;
    }
    
    const savedFile = OutlineFileService.saveGeneratedOutlineText(title, content);
    
    if (savedFile) {
      toast.success('大纲已保存到文件库');
      loadLocalOutlines();
      
      // 如果用户已登录，自动上传到云端
      if (isLoggedIn) {
        setTimeout(async () => {
          try {
            const success = await cloudUpload(savedFile);
            if (success) {
              toast.success('大纲文件已自动同步到云端');
              await loadCloudOutlines();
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
  };

  // 包装云端上传函数，确保返回 Promise<void>
  const uploadToCloud = async (file: OutlineFile): Promise<void> => {
    await cloudUpload(file);
  };

  // 包装云端批量同步函数，确保返回 Promise<void>
  const syncAllToCloud = async (localFiles: OutlineFile[]): Promise<void> => {
    await cloudSyncAll(localFiles);
  };

  // 从云端下载文件到本地 - 修复方法调用
  const downloadFromCloudToLocal = async (cloudFile: OutlineFile): Promise<boolean> => {
    try {
      // 检查本地是否已存在同名文件
      const existingLocalFile = localOutlines.find(f => f.name === cloudFile.name);
      if (existingLocalFile) {
        toast.warning(`本地已存在文件 "${cloudFile.name}"`);
        return false;
      }

      // 创建本地文件 - 修复函数调用：使用正确的参数
      const newLocalFile: OutlineFile = {
        ...cloudFile,
        id: `local-${Date.now()}`, // 生成新的本地ID
        isCloudFile: false
      };

      // 保存到本地存储 - 使用正确的方法名 saveFile
      const success = OutlineFileService.saveFile(newLocalFile.name, newLocalFile.rules);
      if (success) {
        toast.success(`文件 "${cloudFile.name}" 已下载到本地`);
        loadLocalOutlines();
        return true;
      } else {
        toast.error('下载到本地失败');
        return false;
      }
    } catch (error) {
      console.error('下载到本地失败:', error);
      toast.error('下载到本地失败');
      return false;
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
    syncAllToCloud,
    downloadFromCloudToLocal,
    autoSyncToCloud
  };
};
