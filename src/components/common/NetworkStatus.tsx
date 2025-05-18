
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export const NetworkStatus: React.FC = () => {
  const { isOffline, syncUserData } = useAuth();
  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleSync = async () => {
    if (isOffline) {
      toast.error('无法同步，请检查网络连接');
      return;
    }
    
    setIsSyncing(true);
    try {
      await syncUserData();
    } finally {
      setIsSyncing(false);
    }
  };
  
  return (
    <div className="flex items-center text-sm">
      {isOffline ? (
        <div className="flex items-center text-amber-500" title="离线模式">
          <WifiOff className="h-4 w-4 mr-1" />
          <span>离线模式</span>
        </div>
      ) : (
        <div className="flex gap-2">
          <div className="flex items-center text-green-500" title="在线状态">
            <Wifi className="h-4 w-4 mr-1" />
            <span>已连接</span>
          </div>
          
          <button
            onClick={handleSync}
            className="flex items-center text-primary hover:text-primary-600 transition-colors"
            disabled={isSyncing}
            title="同步用户数据"
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>同步</span>
          </button>
        </div>
      )}
    </div>
  );
};
