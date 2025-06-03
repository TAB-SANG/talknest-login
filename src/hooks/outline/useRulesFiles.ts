
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';
import { RulesFile, OutlineRulesFileService } from '@/services/OutlineRulesFileService';

export const useRulesFiles = () => {
  const [rulesFiles, setRulesFiles] = useState<RulesFile[]>([]);
  const [selectedRulesFileId, setSelectedRulesFileId] = useState<string | null>(null);
  const [currentFileName, setCurrentFileName] = useState<string>('');

  // 加载规则文件列表
  useEffect(() => {
    loadRulesFiles();
  }, []);

  // 加载规则文件列表
  const loadRulesFiles = () => {
    try {
      const files = OutlineRulesFileService.getSortedRulesFiles();
      setRulesFiles(files);
      console.log('加载规则文件:', files.length, '个');
    } catch (error) {
      console.error('加载规则文件失败:', error);
      toast.error('加载规则文件失败');
    }
  };

  // 保存当前规则为文件
  const saveCurrentRulesAsFile = (rules: OutlineRule[], fileName?: string): boolean => {
    if (rules.length === 0) {
      toast.error('没有可保存的规则');
      return false;
    }

    const name = fileName || `规则文件-${new Date().toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })}`;

    const savedFile = OutlineRulesFileService.saveRulesFile(name, rules);
    
    if (savedFile) {
      toast.success('规则文件保存成功');
      loadRulesFiles(); // 重新加载文件列表
      setSelectedRulesFileId(savedFile.id);
      setCurrentFileName(savedFile.name);
      return true;
    } else {
      toast.error('保存规则文件失败');
      return false;
    }
  };

  // 从规则文件加载规则
  const loadRulesFromFile = (fileId: string, setRules: (rules: OutlineRule[]) => void): boolean => {
    try {
      const file = OutlineRulesFileService.getRulesFileById(fileId);
      if (file) {
        setRules(file.rules);
        setSelectedRulesFileId(fileId);
        setCurrentFileName(file.name);
        toast.success(`已加载规则文件: ${file.name}`);
        return true;
      } else {
        toast.error('规则文件不存在');
        return false;
      }
    } catch (error) {
      console.error('加载规则文件失败:', error);
      toast.error('加载规则文件失败');
      return false;
    }
  };

  // 保存上传的规则文件
  const saveUploadedRulesFile = (fileName: string, rules: OutlineRule[]): boolean => {
    const savedFile = OutlineRulesFileService.saveRulesFile(fileName, rules);
    
    if (savedFile) {
      toast.success(`规则文件 "${fileName}" 已保存`);
      loadRulesFiles(); // 重新加载文件列表
      return true;
    } else {
      toast.error('保存上传的规则文件失败');
      return false;
    }
  };

  // 删除规则文件
  const deleteRulesFile = (fileId: string): boolean => {
    const success = OutlineRulesFileService.deleteRulesFile(fileId);
    if (success) {
      toast.success('规则文件已删除');
      loadRulesFiles(); // 重新加载文件列表
      
      if (fileId === selectedRulesFileId) {
        setSelectedRulesFileId(null);
        setCurrentFileName('');
      }
      return true;
    } else {
      toast.error('删除规则文件失败');
      return false;
    }
  };

  // 重命名规则文件
  const renameRulesFile = (fileId: string, newName: string): boolean => {
    const success = OutlineRulesFileService.renameRulesFile(fileId, newName);
    if (success) {
      toast.success('规则文件已重命名');
      loadRulesFiles(); // 重新加载文件列表
      
      if (fileId === selectedRulesFileId) {
        setCurrentFileName(newName);
      }
      return true;
    } else {
      toast.error('重命名规则文件失败');
      return false;
    }
  };

  return {
    rulesFiles,
    selectedRulesFileId,
    currentFileName,
    loadRulesFiles,
    saveCurrentRulesAsFile,
    loadRulesFromFile,
    saveUploadedRulesFile,
    deleteRulesFile,
    renameRulesFile
  };
};
