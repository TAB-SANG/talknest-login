
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';

export const useOutlineRules = (initialRules: OutlineRule[] = []) => {
  const [rules, setRules] = useState<OutlineRule[]>(initialRules);
  const [selectedRules, setSelectedRules] = useState<OutlineRule[]>([]);
  
  // 分页相关状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10); // 每页显示10条
  const [totalPages, setTotalPages] = useState(1);
  
  // 计算分页
  useEffect(() => {
    setTotalPages(Math.max(1, Math.ceil(rules.length / pageSize)));
    if (currentPage > Math.ceil(rules.length / pageSize) && rules.length > 0) {
      setCurrentPage(Math.ceil(rules.length / pageSize));
    }
  }, [rules, pageSize, currentPage]);

  // 处理分页
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 添加规则
  const addRule = (rule: OutlineRule) => {
    // 检查规则名称是否已存在
    if (rules.some(r => r.rule_name === rule.rule_name)) {
      toast.error(`规则 "${rule.rule_name}" 已存在`);
      return;
    }
    
    setRules(prev => [...prev, rule]);
    toast.success('规则已添加');
  };

  // 批量添加规则
  const addRules = (newRules: OutlineRule[]) => {
    setRules(prev => [...prev, ...newRules]);
  };

  // 更新规则
  const updateRule = (rule: OutlineRule) => {
    setRules(prev => prev.map(r => 
      r.rule_name === rule.rule_name ? rule : r
    ));
    
    toast.success('规则已更新');
  };

  // 删除规则
  const deleteRule = (ruleName: string) => {
    setRules(prev => prev.filter(r => r.rule_name !== ruleName));
    toast.success('规则已删除');
  };

  // 清空规则
  const clearRules = () => {
    setRules([]);
    setSelectedRules([]);
  };

  // 选择/取消选择规则
  const toggleRuleSelection = (rule: OutlineRule) => {
    setSelectedRules(prev => {
      const isSelected = prev.some(r => r.rule_name === rule.rule_name);
      if (isSelected) {
        return prev.filter(r => r.rule_name !== rule.rule_name);
      } else {
        return [...prev, rule];
      }
    });
  };

  // 清除所有选中的规则
  const clearSelectedRules = () => {
    setSelectedRules([]);
  };

  return {
    rules,
    setRules,
    selectedRules,
    setSelectedRules,
    currentPage,
    totalPages,
    addRule,
    addRules,
    updateRule,
    deleteRule,
    clearRules,
    toggleRuleSelection,
    clearSelectedRules,
    handlePageChange
  };
};
