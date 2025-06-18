
import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

type AiFunctionType = 'writing' | 'summary' | 'tags' | 'outline';

export function useAiFunctionTips() {
  const { user } = useAuth();
  const [currentTip, setCurrentTip] = useState<{
    isOpen: boolean;
    functionType: AiFunctionType | null;
  }>({
    isOpen: false,
    functionType: null
  });

  // 获取提示显示次数的存储key
  const getStorageKey = (functionType: AiFunctionType): string => {
    const userId = user?.id || 'anonymous';
    return `ai_tip_${functionType}_${userId}`;
  };

  // 检查是否需要显示提示
  const shouldShowTip = (functionType: AiFunctionType): boolean => {
    const storageKey = getStorageKey(functionType);
    const showCount = parseInt(localStorage.getItem(storageKey) || '0');
    return showCount < 3;
  };

  // 记录提示显示次数
  const recordTipShown = (functionType: AiFunctionType): void => {
    const storageKey = getStorageKey(functionType);
    const currentCount = parseInt(localStorage.getItem(storageKey) || '0');
    localStorage.setItem(storageKey, (currentCount + 1).toString());
  };

  // 显示提示
  const showTip = useCallback((functionType: AiFunctionType): boolean => {
    if (shouldShowTip(functionType)) {
      setCurrentTip({
        isOpen: true,
        functionType
      });
      recordTipShown(functionType);
      return true;
    }
    return false;
  }, [user?.id]);

  // 关闭提示
  const closeTip = useCallback(() => {
    setCurrentTip({
      isOpen: false,
      functionType: null
    });
  }, []);

  // 获取功能名称
  const getFunctionName = (functionType: AiFunctionType | null): string => {
    const nameMap = {
      writing: '写作AI',
      summary: '摘要生成',
      tags: '标签生成',
      outline: '大纲生成'
    };
    return functionType ? nameMap[functionType] : '';
  };

  return {
    currentTip,
    showTip,
    closeTip,
    getFunctionName,
    shouldShowTip
  };
}
