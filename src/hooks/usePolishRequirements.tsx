import { useState, useCallback } from 'react';
import { PolishRequirement, RequirementAnalysis } from '@/types/polish';
import { toast } from 'sonner';

const REQUIREMENT_CATEGORIES = {
  STYLE: '文风调整',
  GRAMMAR: '语法优化',
  EMOTION: '情感表达',
  STRUCTURE: '结构调整',
  VOCABULARY: '词汇提升',
  RHYTHM: '节奏控制',
  DESCRIPTION: '描写增强',
  OTHER: '其他要求'
};

export const usePolishRequirements = () => {
  const [requirements, setRequirements] = useState<PolishRequirement[]>([]);

  // 分析新需求
  const analyzeRequirement = useCallback((newReq: string, existingReqs: PolishRequirement[]): RequirementAnalysis => {
    const content = newReq.toLowerCase();
    
    // 检测替换关键词
    const replacementKeywords = ['改为', '改成', '不要', '删除', '取消', '换成'];
    const isReplacement = replacementKeywords.some(keyword => content.includes(keyword));
    
    // 检测冲突
    const conflictsWith: string[] = [];
    const mergesWith: string[] = [];
    
    existingReqs.forEach(req => {
      const reqContent = req.content.toLowerCase();
      
      // 冲突检测逻辑
      if (
        (content.includes('正式') && reqContent.includes('口语')) ||
        (content.includes('口语') && reqContent.includes('正式')) ||
        (content.includes('简洁') && reqContent.includes('详细')) ||
        (content.includes('详细') && reqContent.includes('简洁'))
      ) {
        conflictsWith.push(req.id);
      }
      
      // 合并检测逻辑
      if (
        req.category === getCategoryFromContent(content) &&
        !conflictsWith.includes(req.id)
      ) {
        mergesWith.push(req.id);
      }
    });
    
    return {
      isReplacement,
      conflictsWith,
      mergesWith,
      category: getCategoryFromContent(content),
      priority: getPriorityFromContent(content)
    };
  }, []);

  // 从内容推断类别
  const getCategoryFromContent = (content: string): string => {
    if (content.includes('文风') || content.includes('风格') || content.includes('正式') || content.includes('口语')) {
      return REQUIREMENT_CATEGORIES.STYLE;
    }
    if (content.includes('语法') || content.includes('错误') || content.includes('修正')) {
      return REQUIREMENT_CATEGORIES.GRAMMAR;
    }
    if (content.includes('情感') || content.includes('感情') || content.includes('情绪')) {
      return REQUIREMENT_CATEGORIES.EMOTION;
    }
    if (content.includes('结构') || content.includes('段落') || content.includes('逻辑')) {
      return REQUIREMENT_CATEGORIES.STRUCTURE;
    }
    if (content.includes('词汇') || content.includes('用词') || content.includes('替换')) {
      return REQUIREMENT_CATEGORIES.VOCABULARY;
    }
    if (content.includes('节奏') || content.includes('速度') || content.includes('快慢')) {
      return REQUIREMENT_CATEGORIES.RHYTHM;
    }
    if (content.includes('描写') || content.includes('描述') || content.includes('细节')) {
      return REQUIREMENT_CATEGORIES.DESCRIPTION;
    }
    return REQUIREMENT_CATEGORIES.OTHER;
  };

  // 从内容推断优先级
  const getPriorityFromContent = (content: string): number => {
    if (content.includes('重要') || content.includes('关键') || content.includes('必须')) {
      return 1; // 高优先级
    }
    if (content.includes('可以') || content.includes('建议') || content.includes('尽量')) {
      return 3; // 低优先级
    }
    return 2; // 中优先级
  };

  // 添加需求
  const addRequirement = useCallback((content: string): boolean => {
    if (!content.trim()) return false;

    const analysis = analyzeRequirement(content, requirements);
    
    // 处理冲突
    if (analysis.conflictsWith.length > 0) {
      const conflictingReqs = requirements.filter(req => analysis.conflictsWith.includes(req.id));
      const conflictNames = conflictingReqs.map(req => req.content).join('、');
      
      const shouldReplace = window.confirm(
        `新需求与现有需求冲突：${conflictNames}\n是否要替换这些需求？`
      );
      
      if (shouldReplace) {
        setRequirements(prev => prev.filter(req => !analysis.conflictsWith.includes(req.id)));
        toast.info('已替换冲突的需求');
      } else {
        toast.warning('需求添加已取消');
        return false;
      }
    }

    // 创建新需求
    const newRequirement: PolishRequirement = {
      id: 'req-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      category: analysis.category,
      priority: analysis.priority,
      timestamp: new Date().toISOString(),
      isActive: true
    };

    setRequirements(prev => [...prev, newRequirement]);
    
    // 提示用户
    if (analysis.mergesWith.length > 0) {
      toast.success('需求已添加并与相关需求合并');
    } else {
      toast.success('需求已添加');
    }
    
    return true;
  }, [requirements, analyzeRequirement]);

  // 移除需求
  const removeRequirement = useCallback((id: string) => {
    setRequirements(prev => prev.filter(req => req.id !== id));
    toast.success('需求已移除');
  }, []);

  // 移动需求位置
  const moveRequirement = useCallback((id: string, direction: 'up' | 'down') => {
    setRequirements(prev => {
      const currentIndex = prev.findIndex(req => req.id === id);
      if (currentIndex === -1) return prev;
      
      const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newRequirements = [...prev];
      [newRequirements[currentIndex], newRequirements[newIndex]] = 
        [newRequirements[newIndex], newRequirements[currentIndex]];
      
      return newRequirements;
    });
  }, []);

  // 切换需求激活状态
  const toggleRequirement = useCallback((id: string) => {
    setRequirements(prev => prev.map(req => 
      req.id === id ? { ...req, isActive: !req.isActive } : req
    ));
  }, []);

  // 清空所有需求
  const clearAllRequirements = useCallback(() => {
    setRequirements([]);
    toast.success('已清空所有需求');
  }, []);

  // 构建合并后的提示词
  const buildCombinedPrompt = useCallback((newPrompt?: string): string => {
    const activeReqs = requirements.filter(req => req.isActive);
    
    if (activeReqs.length === 0 && !newPrompt) {
      return '';
    }

    let combinedPrompt = '请对以下内容进行润色，具体要求如下：\n\n';
    
    // 按优先级排序需求
    const sortedReqs = [...activeReqs].sort((a, b) => a.priority - b.priority);
    
    // 按类别分组
    const groupedReqs = sortedReqs.reduce((acc, req) => {
      if (!acc[req.category]) {
        acc[req.category] = [];
      }
      acc[req.category].push(req);
      return acc;
    }, {} as Record<string, PolishRequirement[]>);

    // 构建分类需求
    Object.entries(groupedReqs).forEach(([category, reqs]) => {
      combinedPrompt += `${category}要求：\n`;
      reqs.forEach((req, index) => {
        combinedPrompt += `${index + 1}. ${req.content}\n`;
      });
      combinedPrompt += '\n';
    });

    // 添加新需求
    if (newPrompt?.trim()) {
      combinedPrompt += `本次新增要求：\n${newPrompt}\n\n`;
    }

    combinedPrompt += '请在保持原文核心意思的基础上，综合考虑以上所有要求进行润色。';
    
    return combinedPrompt;
  }, [requirements]);

  // 获取需求统计
  const getRequirementStats = useCallback(() => {
    const active = requirements.filter(req => req.isActive).length;
    const total = requirements.length;
    const categories = new Set(requirements.map(req => req.category)).size;
    
    return { active, total, categories };
  }, [requirements]);

  return {
    requirements,
    addRequirement,
    removeRequirement,
    moveRequirement,
    toggleRequirement,
    clearAllRequirements,
    buildCombinedPrompt,
    getRequirementStats,
    analyzeRequirement,
    REQUIREMENT_CATEGORIES
  };
};