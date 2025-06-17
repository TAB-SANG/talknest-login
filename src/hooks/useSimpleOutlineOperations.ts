
import { useState, useEffect } from 'react';
import { OutlineFile, OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { OutlineRulesFileService } from '@/services/OutlineRulesFileService';
import { toast } from 'sonner';

export function useSimpleOutlineOperations() {
  const [localOutlines, setLocalOutlines] = useState<OutlineFile[]>([]);
  const [cloudOutlines, setCloudOutlines] = useState<OutlineFile[]>([]);
  const [savedNovelOutlines, setSavedNovelOutlines] = useState<OutlineFile[]>([]);
  const [rules, setRules] = useState<OutlineRule[]>([]);

  const loadLocalOutlines = async () => {
    try {
      // 获取合并后的所有大纲文件（规则文件 + 生成的文本文件）
      const allOutlines = OutlineFileService.getSortedFiles();
      setLocalOutlines(allOutlines || []);
      console.log('加载本地大纲文件:', allOutlines.length, '个');
    } catch (error) {
      console.error('加载本地大纲失败:', error);
      setLocalOutlines([]);
    }
  };

  const loadCloudOutlines = async () => {
    try {
      // 这里可以添加云端加载逻辑
      setCloudOutlines([]);
    } catch (error) {
      console.error('加载云端大纲失败:', error);
      setCloudOutlines([]);
    }
  };

  const loadSavedNovelOutlines = async () => {
    try {
      // 这里可以添加保存的小说大纲加载逻辑
      setSavedNovelOutlines([]);
    } catch (error) {
      console.error('加载保存的小说大纲失败:', error);
      setSavedNovelOutlines([]);
    }
  };

  const deleteOutlineFile = async (outlineId: string) => {
    try {
      const success = OutlineFileService.deleteFile(outlineId);
      if (success) {
        await loadLocalOutlines(); // 重新加载合并后的数据
        toast.success('大纲文件已删除');
      } else {
        throw new Error('删除失败');
      }
    } catch (error) {
      console.error('删除大纲文件失败:', error);
      toast.error('删除大纲文件失败');
      throw error;
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      const rulesFiles = OutlineRulesFileService.getAllRulesFiles();
      let ruleDeleted = false;
      
      rulesFiles.forEach(file => {
        const originalLength = file.rules.length;
        const updatedRules = file.rules.filter(rule => rule.id !== ruleId);
        
        if (updatedRules.length !== originalLength) {
          ruleDeleted = true;
          // 删除旧文件并创建新文件
          OutlineRulesFileService.deleteRulesFile(file.id);
          if (updatedRules.length > 0) {
            OutlineRulesFileService.saveRulesFile(file.name, updatedRules);
          }
        }
      });
      
      if (ruleDeleted) {
        // 重新加载规则
        const allRules: OutlineRule[] = [];
        OutlineRulesFileService.getAllRulesFiles().forEach(file => {
          if (file.rules) {
            allRules.push(...file.rules);
          }
        });
        setRules(allRules);
        toast.success('规则已删除');
      } else {
        throw new Error('未找到要删除的规则');
      }
    } catch (error) {
      console.error('删除规则失败:', error);
      toast.error('删除规则失败');
      throw error;
    }
  };

  useEffect(() => {
    // 执行初始化时的数据迁移
    OutlineFileService.migrateOutlineData();
    
    loadLocalOutlines();
    
    // 加载所有规则
    try {
      const allRules: OutlineRule[] = [];
      const rulesFiles = OutlineRulesFileService.getAllRulesFiles();
      rulesFiles.forEach(file => {
        if (file.rules && Array.isArray(file.rules)) {
          allRules.push(...file.rules);
        }
      });
      setRules(allRules);
    } catch (error) {
      console.error('加载规则失败:', error);
      setRules([]);
    }
  }, []);

  return {
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    rules,
    loadLocalOutlines,
    loadCloudOutlines,
    loadSavedNovelOutlines,
    deleteOutlineFile,
    deleteRule
  };
}
