
import { useState, useEffect } from 'react';
import { OutlineFile, OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { OutlineRulesFileService } from '@/services/OutlineRulesFileService';

export function useSimpleOutlineOperations() {
  const [localOutlines, setLocalOutlines] = useState<OutlineFile[]>([]);
  const [cloudOutlines, setCloudOutlines] = useState<OutlineFile[]>([]);
  const [savedNovelOutlines, setSavedNovelOutlines] = useState<OutlineFile[]>([]);
  const [rules, setRules] = useState<OutlineRule[]>([]);

  const loadLocalOutlines = async () => {
    try {
      const outlines = OutlineFileService.getAllFiles();
      setLocalOutlines(outlines);
    } catch (error) {
      console.error('加载本地大纲失败:', error);
    }
  };

  const loadCloudOutlines = async () => {
    try {
      // 这里可以添加云端加载逻辑
      setCloudOutlines([]);
    } catch (error) {
      console.error('加载云端大纲失败:', error);
    }
  };

  const loadSavedNovelOutlines = async () => {
    try {
      // 这里可以添加保存的小说大纲加载逻辑
      setSavedNovelOutlines([]);
    } catch (error) {
      console.error('加载保存的小说大纲失败:', error);
    }
  };

  const deleteOutlineFile = async (outlineId: string) => {
    try {
      OutlineFileService.deleteFile(outlineId);
      await loadLocalOutlines();
    } catch (error) {
      console.error('删除大纲文件失败:', error);
      throw error;
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      const rulesFiles = OutlineRulesFileService.getAllRulesFiles();
      rulesFiles.forEach(file => {
        const updatedRules = file.rules.filter(rule => rule.id !== ruleId);
        if (updatedRules.length !== file.rules.length) {
          // 创建新的文件对象
          const updatedFile = {
            ...file,
            rules: updatedRules
          };
          
          // 删除旧文件并创建新文件
          OutlineRulesFileService.deleteRulesFile(file.id);
          OutlineRulesFileService.saveRulesFile(updatedFile.name, updatedRules);
        }
      });
      
      // 重新加载规则
      const allRules: OutlineRule[] = [];
      OutlineRulesFileService.getAllRulesFiles().forEach(file => {
        allRules.push(...file.rules);
      });
      setRules(allRules);
    } catch (error) {
      console.error('删除规则失败:', error);
      throw error;
    }
  };

  useEffect(() => {
    loadLocalOutlines();
    
    // 加载所有规则
    const allRules: OutlineRule[] = [];
    OutlineRulesFileService.getAllRulesFiles().forEach(file => {
      allRules.push(...file.rules);
    });
    setRules(allRules);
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
