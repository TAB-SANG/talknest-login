import { useCallback, useRef, useEffect } from 'react';

/**
 * 异步存储队列管理 Hook
 * 使用 requestIdleCallback 和防抖机制优化 localStorage 写入性能
 */
export function useAsyncStorage() {
  const saveQueueRef = useRef<Map<string, { data: string; timestamp: number }>>(new Map());
  const saveTimeoutRef = useRef<number | null>(null);
  const isUnloadingRef = useRef(false);

  /**
   * 执行实际的保存操作
   */
  const flushSaveQueue = useCallback(() => {
    if (saveQueueRef.current.size === 0) return;

    const queue = Array.from(saveQueueRef.current.entries());
    saveQueueRef.current.clear();

    try {
      queue.forEach(([key, { data }]) => {
        localStorage.setItem(key, data);
      });
      console.log(`[AsyncStorage] 批量保存完成: ${queue.length} 项`);
    } catch (error) {
      console.error('[AsyncStorage] 保存失败:', error);
      // 如果保存失败，重新加入队列
      queue.forEach(([key, value]) => {
        saveQueueRef.current.set(key, value);
      });
    }
  }, []);

  /**
   * 异步保存到 localStorage
   * 使用 requestIdleCallback 在浏览器空闲时保存
   */
  const asyncSave = useCallback((key: string, data: string) => {
    // 添加到保存队列
    saveQueueRef.current.set(key, { data, timestamp: Date.now() });

    // 清除之前的定时器
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // 使用防抖：300ms 后执行保存
    saveTimeoutRef.current = window.setTimeout(() => {
      if (isUnloadingRef.current) {
        // 如果正在卸载页面，立即同步保存
        flushSaveQueue();
        return;
      }

      // 使用 requestIdleCallback 在浏览器空闲时保存
      if ('requestIdleCallback' in window) {
        requestIdleCallback(
          () => {
            flushSaveQueue();
          },
          { timeout: 500 } // 最多等待 500ms
        );
      } else {
        // 降级方案：使用 setTimeout
        setTimeout(flushSaveQueue, 0);
      }
    }, 300); // 防抖延迟 300ms
  }, [flushSaveQueue]);

  /**
   * 立即同步保存（用于页面卸载时）
   */
  const syncSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    flushSaveQueue();
  }, [flushSaveQueue]);

  /**
   * 监听页面卸载事件，确保数据被保存
   */
  useEffect(() => {
    const handleBeforeUnload = () => {
      isUnloadingRef.current = true;
      syncSave();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // 页面进入后台时立即保存
        syncSave();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      // 组件卸载时确保保存
      syncSave();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [syncSave]);

  return {
    asyncSave,
    syncSave,
  };
}
