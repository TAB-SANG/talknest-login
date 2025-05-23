
import { useState, useEffect } from 'react';
import { OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';

const RULES_PER_PAGE = 10;

export const useOutlineRules = () => {
  const [rules, setRules] = useState<OutlineRule[]>([]);
  const [selectedRules, setSelectedRules] = useState<OutlineRule[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // 计算总页数
  const totalPages = Math.ceil(rules.length / RULES_PER_PAGE);

  // 从本地存储加载规则
  useEffect(() => {
    const loadRulesFromStorage = () => {
      try {
        const storedRules = localStorage.getItem('currentOutlineRules');
        if (storedRules) {
          const parsedRules = JSON.parse(storedRules);
          if (Array.isArray(parsedRules)) {
            setRules(parsedRules);
          }
        }
      } catch (error) {
        console.error('加载大纲规则失败:', error);
      }
    };

    loadRulesFromStorage();
  }, []);

  // 保存规则到本地存储
  const saveRulesToStorage = (rulesToSave: OutlineRule[]) => {
    try {
      localStorage.setItem('currentOutlineRules', JSON.stringify(rulesToSave));
    } catch (error) {
      console.error('保存大纲规则失败:', error);
    }
  };

  // 更新规则并保存到本地存储
  const updateRules = (newRules: OutlineRule[] | ((prevRules: OutlineRule[]) => OutlineRule[])) => {
    setRules(prevRules => {
      const updatedRules = typeof newRules === 'function' ? newRules(prevRules) : newRules;
      saveRulesToStorage(updatedRules);
      return updatedRules;
    });
  };

  const addRule = (rule: OutlineRule) => {
    updateRules(prevRules => {
      // 检查是否已存在同名规则
      const exists = prevRules.some(r => r.rule_name === rule.rule_name);
      if (exists) {
        return prevRules;
      }
      return [...prevRules, rule];
    });
  };

  const updateRule = (updatedRule: OutlineRule) => {
    updateRules(prevRules => 
      prevRules.map(rule => 
        rule.rule_name === updatedRule.rule_name ? updatedRule : rule
      )
    );
  };

  const deleteRule = (ruleName: string) => {
    updateRules(prevRules => prevRules.filter(rule => rule.rule_name !== ruleName));
  };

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

  const clearSelectedRules = () => {
    setSelectedRules([]);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return {
    rules,
    setRules: updateRules,
    selectedRules,
    setSelectedRules,
    currentPage,
    totalPages,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules,
    handlePageChange
  };
};
