import { useState, useEffect } from 'react';
import { SimpleRule, SimpleRuleFile } from '@/types/simpleRule';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { toast } from 'sonner';

export function useSimpleDetailedRules() {
  const [rules, setRules] = useState<SimpleRule[]>([]);
  const [ruleFiles, setRuleFiles] = useState<SimpleRuleFile[]>([]);
  const [selectedRules, setSelectedRules] = useState<SimpleRule[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载所有规则和文件
  const loadRules = () => {
    try {
      setLoading(true);
      const files = SimpleRuleService.getSortedRuleFiles('detailed');
      const allRules = SimpleRuleService.getAllRules('detailed');
      
      setRuleFiles(files);
      setRules(allRules);
    } catch (error) {
      console.error('加载细纲规则失败:', error);
      toast.error('加载规则失败');
    } finally {
      setLoading(false);
    }
  };

  // 添加规则
  const addRule = (rule: SimpleRule) => {
    try {
      // 检查规则名称是否重复
      if (rules.some(r => r.name === rule.name && r.id !== rule.id)) {
        toast.error('规则名称已存在');
        return false;
      }

      // 创建临时文件来存储单个规则
      const fileName = `规则_${rule.name}`;
      const ruleFile = SimpleRuleService.saveRuleFile('detailed', fileName, [rule]);
      
      if (ruleFile) {
        loadRules(); // 重新加载
        toast.success('规则添加成功');
        return true;
      }
      return false;
    } catch (error) {
      console.error('添加规则失败:', error);
      toast.error('添加规则失败');
      return false;
    }
  };

  // 更新规则
  const updateRule = (updatedRule: SimpleRule) => {
    try {
      // 找到包含这个规则的文件
      const targetFile = ruleFiles.find(file => 
        file.rules.some(rule => rule.id === updatedRule.id)
      );

      if (!targetFile) {
        toast.error('未找到规则对应的文件');
        return false;
      }

      // 更新文件中的规则
      const updatedRules = targetFile.rules.map(rule => 
        rule.id === updatedRule.id ? updatedRule : rule
      );

      const success = SimpleRuleService.updateRuleFileRules('detailed', targetFile.id, updatedRules);
      
      if (success) {
        loadRules(); // 重新加载
        toast.success('规则更新成功');
        return true;
      }
      return false;
    } catch (error) {
      console.error('更新规则失败:', error);
      toast.error('更新规则失败');
      return false;
    }
  };

  // 删除规则
  const deleteRule = (rule: SimpleRule) => {
    try {
      // 找到包含这个规则的文件
      const targetFile = ruleFiles.find(file => 
        file.rules.some(r => r.id === rule.id)
      );

      if (!targetFile) {
        toast.error('未找到规则对应的文件');
        return false;
      }

      // 如果文件只有一个规则，删除整个文件
      if (targetFile.rules.length === 1) {
        const success = SimpleRuleService.deleteRuleFile('detailed', targetFile.id);
        if (success) {
          loadRules();
          toast.success('规则删除成功');
          return true;
        }
      } else {
        // 删除规则，保留文件
        const updatedRules = targetFile.rules.filter(r => r.id !== rule.id);
        const success = SimpleRuleService.updateRuleFileRules('detailed', targetFile.id, updatedRules);
        
        if (success) {
          loadRules();
          toast.success('规则删除成功');
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('删除规则失败:', error);
      toast.error('删除规则失败');
      return false;
    }
  };

  // 切换规则选中状态
  const toggleRuleSelection = (rule: SimpleRule) => {
    setSelectedRules(prev => {
      const isSelected = prev.some(r => r.id === rule.id);
      if (isSelected) {
        return prev.filter(r => r.id !== rule.id);
      } else {
        return [...prev, rule];
      }
    });
  };

  // 清空选中规则
  const clearSelectedRules = () => {
    setSelectedRules([]);
  };

  // 初始化加载
  useEffect(() => {
    loadRules();
  }, []);

  return {
    rules,
    ruleFiles,
    selectedRules,
    loading,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules,
    loadRules
  };
}