
import { useState, useEffect } from 'react';
import { OutlineRule } from '@/types/outline';

const RULES_PER_PAGE = 10;
const STORAGE_KEY = 'currentOutlineRules';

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
        const storedRules = localStorage.getItem(STORAGE_KEY);
        if (storedRules) {
          const parsedRules = JSON.parse(storedRules);
          if (Array.isArray(parsedRules)) {
            console.log('从本地存储加载大纲规则:', parsedRules.length, '条');
            setRules(parsedRules);
          }
        } else {
          console.log('本地存储中没有找到大纲规则');
        }
      } catch (error) {
        console.error('加载大纲规则失败:', error);
        setRules([]);
      }
    };

    loadRulesFromStorage();
  }, []);

  // 保存规则到本地存储
  const saveRulesToStorage = (rulesToSave: OutlineRule[]) => {
    try {
      console.log('保存大纲规则到本地存储:', rulesToSave.length, '条');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rulesToSave));
      console.log('大纲规则保存成功');
    } catch (error) {
      console.error('保存大纲规则失败:', error);
    }
  };

  // 更新规则并保存到本地存储
  const updateRules = (newRules: OutlineRule[] | ((prevRules: OutlineRule[]) => OutlineRule[])) => {
    setRules(prevRules => {
      const updatedRules = typeof newRules === 'function' ? newRules(prevRules) : newRules;
      console.log('更新规则:', updatedRules.length, '条');
      saveRulesToStorage(updatedRules);
      return updatedRules;
    });
  };

  const addRule = (rule: OutlineRule) => {
    console.log('添加新规则:', rule.rule_name);
    updateRules(prevRules => {
      // 检查是否已存在同名规则
      const exists = prevRules.some(r => r.rule_name === rule.rule_name);
      if (exists) {
        console.log('规则已存在，跳过添加');
        return prevRules;
      }
      console.log('添加规则成功');
      return [...prevRules, rule];
    });
  };

  const updateRule = (updatedRule: OutlineRule) => {
    console.log('更新规则:', updatedRule.rule_name);
    updateRules(prevRules => 
      prevRules.map(rule => 
        rule.rule_name === updatedRule.rule_name ? updatedRule : rule
      )
    );
  };

  const deleteRule = (ruleName: string) => {
    console.log('删除规则:', ruleName);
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
