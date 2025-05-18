
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNovel } from '@/contexts/NovelContext';
import { Wifi, WifiOff, RefreshCw, HardDrive } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export const NetworkStatus: React.FC = () => {
  const { isOffline, syncUserData } = useAuth();
  const { isFileSystemEnabled, isFileSystemSupported, enableFileSystem } = useNovel();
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
  
  const handleEnableFileSystem = async () => {
    await enableFileSystem();
  };
  
  return (
    <div className="flex items-center text-sm">
      <div className="flex flex-col gap-2">
        {/* 网络状态 */}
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
        
        {/* 文件系统状态 */}
        <div className="flex items-center gap-2">
          {isFileSystemEnabled ? (
            <div className="flex items-center text-green-500" title="文件系统已启用">
              <HardDrive className="h-4 w-4 mr-1" />
              <span>文件系统已启用</span>
            </div>
          ) : isFileSystemSupported ? (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleEnableFileSystem}
              className="flex items-center gap-1 text-xs"
            >
              <HardDrive className="h-4 w-4 mr-1" />
              启用文件系统
            </Button>
          ) : (
            <div className="flex items-center text-amber-500" title="文件系统不可用">
              <HardDrive className="h-4 w-4 mr-1" />
              <span>文件系统不支持</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
