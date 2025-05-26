import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule, OutlineFile } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { supabase } from '@/integrations/supabase/client';

export const useOutlineFiles = () => {
  const [fileName, setFileName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  // 本地存储的大纲文件
  const [localOutlines, setLocalOutlines] = useState<OutlineFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  // 数据库存储的大纲关联
  const [savedNovelOutlines, setSavedNovelOutlines] = useState<{id: string, name: string}[]>([]);
  const [selectedNovelId, setSelectedNovelId] = useState<string | null>(null);
  
  // 导出对话框状态
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFileName, setExportFileName] = useState('outline-rules.json');

  // 加载本地大纲文件（支持云端同步）
  const loadLocalOutlines = async (userId?: string) => {
    try {
      let files;
      if (userId) {
        // 如果有用户ID，从云端加载并合并
        files = await OutlineFileService.loadAndMergeFromCloud(userId);
      } else {
        // 否则只加载本地文件
        files = OutlineFileService.getSortedFiles();
      }
      
      setLocalOutlines(files);
      console.log('加载大纲文件:', files.length, '个');
    } catch (error) {
      console.error('加载大纲文件失败:', error);
      // 发生错误时回退到本地文件
      const files = OutlineFileService.getSortedFiles();
      setLocalOutlines(files);
    }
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
        // 使用类型断言确保类型转换正确
        const outlineRules = data.outline as unknown as OutlineRule[];
        
        // 处理可能没有新字段的旧数据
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

  // 删除本地文件（支持云端同步）
  const deleteLocalFile = (id: string, userId?: string) => {
    const success = OutlineFileService.deleteFile(id, userId);
    if (success) {
      toast.success('文件已删除');
      loadLocalOutlines(userId); // 刷新本地文件列表
      
      // 如果删除的是当前选中的文件，清空规则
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

  // 重命名本地文件
  const renameLocalFile = (id: string, newName: string) => {
    const success = OutlineFileService.renameFile(id, newName);
    if (success) {
      toast.success('文件已重命名');
      loadLocalOutlines(); // 刷新本地文件列表
      
      // 如果重命名的是当前选中的文件，更新文件名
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

  // 保存生成的大纲（支持云端同步）
  const saveGeneratedOutline = async (title: string, content: string, userId?: string) => {
    if (!content) {
      toast.error('没有可保存的大纲内容');
      return false;
    }
    
    // 保存为文本格式到本地文件库（支持云端同步）
    const savedFile = OutlineFileService.saveGeneratedOutlineText(title, content, userId);
    
    if (savedFile) {
      toast.success('大纲已保存到文件库');
      loadLocalOutlines(userId); // 立即刷新本地文件列表
      return true;
    } else {
      toast.error('保存大纲失败');
      return false;
    }
  };

  return {
    fileName,
    setFileName,
    loading,
    setLoading,
    localOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    exportDialogOpen,
    setExportDialogOpen,
    exportFileName,
    setExportFileName,
    loadLocalOutlines,
    loadSavedNovelOutlines,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    deleteLocalFile,
    renameLocalFile,
    exportRules,
    saveGeneratedOutline
  };
};
