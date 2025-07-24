import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface NetworkStatus {
  isOnline: boolean;
  isConnected: boolean;
  connectionType: string;
  effectiveType: string;
  rtt: number;
  downlink: number;
}

export function useNetworkStatus() {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isConnected: navigator.onLine,
    connectionType: 'unknown',
    effectiveType: 'unknown',
    rtt: 0,
    downlink: 0
  });

  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);

  // 检查实际网络连通性
  const checkConnectivity = async (): Promise<boolean> => {
    try {
      // 使用多个测试端点提高可靠性
      const testEndpoints = [
        'https://httpbin.org/status/200',
        'https://jsonplaceholder.typicode.com/posts/1',
        'https://api.github.com/zen'
      ];

      for (const endpoint of testEndpoints) {
        try {
          const response = await fetch(endpoint, {
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-cache',
            signal: AbortSignal.timeout(3000)
          });
          
          // 如果有任何一个端点响应，认为网络正常
          return true;
        } catch (endpointError) {
          console.warn(`端点 ${endpoint} 测试失败:`, endpointError);
        }
      }
      
      return false;
    } catch (error) {
      console.error('网络连通性检查失败:', error);
      return false;
    }
  };

  // 获取详细网络信息
  const getNetworkInfo = (): Partial<NetworkStatus> => {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;

    if (connection) {
      return {
        connectionType: connection.type || 'unknown',
        effectiveType: connection.effectiveType || 'unknown',
        rtt: connection.rtt || 0,
        downlink: connection.downlink || 0
      };
    }

    return {
      connectionType: 'unknown',
      effectiveType: 'unknown',
      rtt: 0,
      downlink: 0
    };
  };

  // 自动重连机制
  const attemptReconnect = async () => {
    if (isReconnecting) return;
    
    setIsReconnecting(true);
    const maxAttempts = 5;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      console.log(`尝试重连 (${attempt}/${maxAttempts})`);
      
      const isConnected = await checkConnectivity();
      
      if (isConnected) {
        console.log('网络重连成功');
        setNetworkStatus(prev => ({
          ...prev,
          isOnline: true,
          isConnected: true,
          ...getNetworkInfo()
        }));
        setReconnectAttempts(0);
        setIsReconnecting(false);
        toast.success('网络连接已恢复');
        return true;
      }
      
      setReconnectAttempts(attempt);
      
      // 如果不是最后一次尝试，等待后重试
      if (attempt < maxAttempts) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10000); // 指数退避，最大10秒
        console.log(`${delay}ms 后进行下一次重连尝试`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    setIsReconnecting(false);
    toast.error('网络重连失败，请检查网络设置');
    return false;
  };

  // 网络状态变化处理
  useEffect(() => {
    const updateOnlineStatus = async () => {
      const isOnline = navigator.onLine;
      const isConnected = isOnline ? await checkConnectivity() : false;
      
      setNetworkStatus(prev => ({
        ...prev,
        isOnline,
        isConnected,
        ...getNetworkInfo()
      }));

      if (!isConnected && reconnectAttempts === 0) {
        console.log('检测到网络断开，开始自动重连');
        attemptReconnect();
      }
    };

    const handleOnline = () => {
      console.log('浏览器报告网络已连接');
      updateOnlineStatus();
    };

    const handleOffline = () => {
      console.log('浏览器报告网络已断开');
      setNetworkStatus(prev => ({
        ...prev,
        isOnline: false,
        isConnected: false
      }));
      toast.warning('网络连接已断开');
    };

    // 监听网络事件
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // 监听连接变化（如果支持）
    const connection = (navigator as any).connection;
    if (connection) {
      const handleConnectionChange = () => {
        console.log('网络连接类型发生变化');
        updateOnlineStatus();
      };
      
      connection.addEventListener('change', handleConnectionChange);
      
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        connection.removeEventListener('change', handleConnectionChange);
      };
    }

    // 定期检查网络状态
    const networkCheckInterval = setInterval(() => {
      updateOnlineStatus();
    }, 30000); // 每30秒检查一次

    // 初始检查
    updateOnlineStatus();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(networkCheckInterval);
    };
  }, [reconnectAttempts]);

  return {
    ...networkStatus,
    reconnectAttempts,
    isReconnecting,
    attemptReconnect,
    checkConnectivity
  };
}