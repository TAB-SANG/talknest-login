
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNovel } from '@/contexts/NovelContext';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export const NetworkStatus: React.FC = () => {
  const { isOffline, syncUserData, logout } = useAuth();
  const [lastOnlineTime, setLastOnlineTime] = useState<Date | null>(null);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'poor' | 'unknown'>('unknown');

  // 记录上次在线时间
  useEffect(() => {
    if (!isOffline) {
      setLastOnlineTime(new Date());
    }
  }, [isOffline]);

  // 测试网络连接质量
  useEffect(() => {
    if (isOffline) {
      setConnectionQuality('unknown');
      return;
    }

    const checkConnectionQuality = async () => {
      try {
        const startTime = Date.now();
        const response = await fetch('https://fsbrmyqvzfbndwtkiugd.supabase.co/ping', { 
          method: 'GET',
          cache: 'no-store'
        });
        const endTime = Date.now();
        const latency = endTime - startTime;
        
        if (response.ok) {
          setConnectionQuality(latency < 300 ? 'good' : 'poor');
        } else {
          setConnectionQuality('poor');
        }
      } catch (error) {
        setConnectionQuality('poor');
      }
    };

    checkConnectionQuality();
    const intervalId = setInterval(checkConnectionQuality, 30000); // 每30秒检查一次
    
    return () => clearInterval(intervalId);
  }, [isOffline]);

  const handleSync = async () => {
    if (isOffline) {
      toast.error('无法同步，请检查网络连接');
      return;
    }
    
    try {
      await syncUserData();
    } catch (error) {
      console.error('同步错误:', error);
    }
  };

  // 如果离线时间超过5分钟，自动登出
  useEffect(() => {
    if (isOffline && lastOnlineTime) {
      const intervalId = setInterval(() => {
        const now = new Date();
        const offlineTimeInMinutes = (now.getTime() - lastOnlineTime.getTime()) / (1000 * 60);
        
        if (offlineTimeInMinutes >= 5) {
          toast.error('您的网络连接已断开超过5分钟，系统已自动登出');
          logout();
          clearInterval(intervalId);
        }
      }, 60000); // 每分钟检查一次
      
      return () => clearInterval(intervalId);
    }
  }, [isOffline, lastOnlineTime, logout]);
  
  return (
    <div className="flex items-center text-sm">
      <div className="flex flex-col gap-2">
        {/* 网络状态 */}
        {isOffline ? (
          <div className="flex items-center text-red-500 animate-pulse" title="离线模式">
            <WifiOff className="h-4 w-4 mr-1" />
            <span>网络已断开</span>
          </div>
        ) : (
          <div className="flex gap-2">
            <div 
              className={`flex items-center ${
                connectionQuality === 'good' ? 'text-green-500' : 
                connectionQuality === 'poor' ? 'text-yellow-500' : 'text-gray-400'
              }`} 
              title="在线状态"
            >
              <Wifi className="h-4 w-4 mr-1" />
              <span>
                {connectionQuality === 'good' ? '网络良好' : 
                 connectionQuality === 'poor' ? '网络较慢' : '检测网络...'}
              </span>
            </div>
            
            <button
              onClick={handleSync}
              className="flex items-center text-primary hover:text-primary-600 transition-colors"
              disabled={isOffline}
              title="同步用户数据"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              <span>同步</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
