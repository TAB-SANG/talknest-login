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

  // 加载本地大纲文件 - 添加防重复机制
  const loadLocalOutlines = () => {
    try {
      const files = OutlineFileService.getSortedFiles();
      console.log('原始加载的文件数量:', files.length);
      
      // 去重处理 - 按name+id去重，确保唯一性
      const uniqueFiles = files.reduce((acc: OutlineFile[], current) => {
        const existingIndex = acc.findIndex(file => file.id === current.id);
        if (existingIndex === -1) {
          acc.push({ ...current, isCloudFile: false });
        }
        return acc;
      }, []);
      
      console.log('去重后的文件数量:', uniqueFiles.length);
      setLocalOutlines(uniqueFiles);
    } catch (error) {
      console.error('加载本地文件失败:', error);
      toast.error('加载本地文件失败');
      setLocalOutlines([]);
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

  // 获取所有文件（只返回本地文件）
  const getAllOutlines = (): OutlineFile[] => {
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

  // 从云端文件加载大纲规则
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

  // 删除本地文件 - 添加更强的删除确认
  const deleteLocalFile = (id: string) => {
    try {
      console.log('准备删除文件ID:', id);
      
      // 先从状态中移除
      const fileToDelete = localOutlines.find(f => f.id === id);
      if (fileToDelete) {
        console.log('删除文件:', fileToDelete.name);
      }
      
      const success = OutlineFileService.deleteFile(id);
      if (success) {
        // 立即更新状态，而不是重新加载
        setLocalOutlines(prev => prev.filter(f => f.id !== id));
        
        if (id === selectedFileId) {
          setFileName('');
          setSelectedFileId(null);
        }
        
        toast.success('文件已删除');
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

  // 重命名本地文件 - 优化状态更新，确保文件名正确同步
  const renameLocalFile = (id: string, newName: string) => {
    try {
      console.log('重命名文件:', id, '新名称:', newName);
      
      const success = OutlineFileService.renameFile(id, newName);
      if (success) {
        // 立即更新状态
        setLocalOutlines(prev => prev.map(f => 
          f.id === id ? { ...f, name: newName } : f
        ));
        
        // 如果这是当前选中的文件，也要更新文件名状态
        if (id === selectedFileId) {
          setFileName(newName);
          console.log('更新当前选中文件名:', newName);
        }
        
        toast.success('文件已重命名');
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

  // 保存生成的大纲 - 优化去重和状态更新
  const saveGeneratedOutline = async (title: string, content: string) => {
    if (!content) {
      toast.error('没有可保存的大纲内容');
      return false;
    }
    
    try {
      console.log('保存生成的大纲:', title);
      
      // 检查是否存在同名文件，如果存在则先删除
      const existingFile = localOutlines.find(f => f.name === title);
      if (existingFile) {
        console.log('发现同名文件，先删除:', existingFile.id);
        OutlineFileService.deleteFile(existingFile.id);
      }
      
      const savedFile = OutlineFileService.saveGeneratedOutlineText(title, content);
      
      if (savedFile) {
        console.log('文件保存成功:', savedFile.id, savedFile.name);
        
        // 立即更新状态而不是重新加载全部
        setLocalOutlines(prev => {
          // 移除同名文件（如果存在）
          const filteredFiles = prev.filter(f => f.name !== title);
          // 添加新文件
          return [...filteredFiles, { ...savedFile, isCloudFile: false }];
        });
        
        toast.success('大纲已保存到文件库');
        
        // 如果用户已登录，尝试自动上传到云端
        if (isLoggedIn) {
          setTimeout(async () => {
            try {
              const success = await cloudUpload(savedFile);
              if (success) {
                await loadCloudOutlines(); // 只刷新云端文件列表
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

  // 上传到云端 - 修复重命名后上传名字不正确的问题
  const uploadToCloud = async (file: OutlineFile): Promise<void> => {
    try {
      // 获取最新的文件信息，确保使用最新的文件名
      const latestFile = OutlineFileService.getFileById(file.id);
      const fileToUpload = latestFile || file;
      
      console.log('准备上传文件到云端:', fileToUpload.name, 'ID:', fileToUpload.id);
      
      const success = await cloudUpload(fileToUpload);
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
      // 如果有选中的文件ID，获取最新的文件信息
      let fileToUpload: OutlineFile;
      
      if (selectedFileId) {
        const latestFile = OutlineFileService.getFileById(selectedFileId);
        if (latestFile) {
          fileToUpload = latestFile;
          console.log('使用最新文件信息上传:', latestFile.name);
        } else {
          // 创建临时文件对象用于上传
          fileToUpload = {
            id: `temp-${Date.now()}`,
            name: fileName,
            rules: rules,
            createdAt: new Date().toISOString(),
            isCloudFile: false
          };
        }
      } else {
        // 创建临时文件对象用于上传
        fileToUpload = {
          id: `temp-${Date.now()}`,
          name: fileName,
          rules: rules,
          createdAt: new Date().toISOString(),
          isCloudFile: false
        };
      }

      const success = await cloudUpload(fileToUpload);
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
