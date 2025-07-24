import { useState, useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface QueuedRequest {
  id: string;
  request: () => Promise<any>;
  priority: number;
  retries: number;
  maxRetries: number;
  timestamp: number;
}

interface RequestQueueStatus {
  pending: number;
  processing: boolean;
  failed: number;
  completed: number;
}

export function useRequestQueue() {
  const [queue, setQueue] = useState<QueuedRequest[]>([]);
  const [status, setStatus] = useState<RequestQueueStatus>({
    pending: 0,
    processing: false,
    failed: 0,
    completed: 0
  });
  
  const processingRef = useRef(false);
  const abortControllersRef = useRef(new Map<string, AbortController>());

  // 添加请求到队列
  const enqueueRequest = useCallback((
    request: () => Promise<any>,
    options: {
      priority?: number;
      maxRetries?: number;
      id?: string;
    } = {}
  ): Promise<any> => {
    const {
      priority = 0,
      maxRetries = 3,
      id = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    } = options;

    return new Promise((resolve, reject) => {
      const queuedRequest: QueuedRequest = {
        id,
        request: async () => {
          try {
            const result = await request();
            resolve(result);
            return result;
          } catch (error) {
            reject(error);
            throw error;
          }
        },
        priority,
        retries: 0,
        maxRetries,
        timestamp: Date.now()
      };

      setQueue(prev => {
        const newQueue = [...prev, queuedRequest];
        // 按优先级和时间排序
        newQueue.sort((a, b) => {
          if (a.priority !== b.priority) {
            return b.priority - a.priority; // 高优先级优先
          }
          return a.timestamp - b.timestamp; // 早提交的优先
        });
        return newQueue;
      });

      setStatus(prev => ({
        ...prev,
        pending: prev.pending + 1
      }));

      // 启动队列处理
      processQueue();
    });
  }, []);

  // 处理队列
  const processQueue = useCallback(async () => {
    if (processingRef.current) return;
    
    processingRef.current = true;
    setStatus(prev => ({ ...prev, processing: true }));

    while (true) {
      const currentRequest = queue[0];
      if (!currentRequest) break;

      // 从队列中移除当前请求
      setQueue(prev => prev.slice(1));
      setStatus(prev => ({ 
        ...prev, 
        pending: Math.max(0, prev.pending - 1) 
      }));

      try {
        console.log(`开始处理请求: ${currentRequest.id}`);
        await currentRequest.request();
        
        setStatus(prev => ({ 
          ...prev, 
          completed: prev.completed + 1 
        }));
        
        console.log(`请求完成: ${currentRequest.id}`);
      } catch (error) {
        console.error(`请求失败: ${currentRequest.id}`, error);
        
        // 重试逻辑
        if (currentRequest.retries < currentRequest.maxRetries) {
          currentRequest.retries++;
          console.log(`重试请求 ${currentRequest.id} (${currentRequest.retries}/${currentRequest.maxRetries})`);
          
          // 指数退避延迟
          const delay = Math.min(1000 * Math.pow(2, currentRequest.retries - 1), 10000);
          setTimeout(() => {
            setQueue(prev => {
              const newQueue = [currentRequest, ...prev];
              newQueue.sort((a, b) => {
                if (a.priority !== b.priority) {
                  return b.priority - a.priority;
                }
                return a.timestamp - b.timestamp;
              });
              return newQueue;
            });
            setStatus(prev => ({ 
              ...prev, 
              pending: prev.pending + 1 
            }));
          }, delay);
        } else {
          setStatus(prev => ({ 
            ...prev, 
            failed: prev.failed + 1 
          }));
          
          toast.error(`请求最终失败: ${error.message}`);
        }
      }

      // 请求间添加小延迟，避免过于频繁
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    processingRef.current = false;
    setStatus(prev => ({ ...prev, processing: false }));
  }, [queue]);

  // 取消特定请求
  const cancelRequest = useCallback((requestId: string) => {
    setQueue(prev => prev.filter(req => req.id !== requestId));
    
    const controller = abortControllersRef.current.get(requestId);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(requestId);
    }
    
    setStatus(prev => ({ 
      ...prev, 
      pending: Math.max(0, prev.pending - 1) 
    }));
  }, []);

  // 清空队列
  const clearQueue = useCallback(() => {
    // 中止所有正在进行的请求
    abortControllersRef.current.forEach(controller => {
      controller.abort();
    });
    abortControllersRef.current.clear();
    
    setQueue([]);
    setStatus({
      pending: 0,
      processing: false,
      failed: 0,
      completed: 0
    });
    
    processingRef.current = false;
    toast.info('请求队列已清空');
  }, []);

  // 创建带取消功能的请求
  const createCancellableRequest = useCallback((
    requestFn: (signal: AbortSignal) => Promise<any>,
    requestId: string
  ) => {
    return () => {
      const controller = new AbortController();
      abortControllersRef.current.set(requestId, controller);
      
      return requestFn(controller.signal).finally(() => {
        abortControllersRef.current.delete(requestId);
      });
    };
  }, []);

  return {
    enqueueRequest,
    cancelRequest,
    clearQueue,
    createCancellableRequest,
    status,
    queueLength: queue.length
  };
}