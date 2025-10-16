
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Loader2,
  RefreshCw,
  Upload
} from 'lucide-react';
import { OutlineRule } from '@/types/outline';
import { toast } from 'sonner';

interface CloudSyncButtonsProps {
  isLoggedIn: boolean;
  isCloudLoading: boolean;
  isSyncing: boolean;
  currentRules?: OutlineRule[];
  fileName?: string;
  onAutoSync?: () => Promise<void>;
  onUploadCurrent?: (rules: OutlineRule[]) => Promise<void>;
  onUpdate?: () => void;
}

const CloudSyncButtons: React.FC<CloudSyncButtonsProps> = ({
  isLoggedIn,
  isCloudLoading,
  isSyncing,
  currentRules = [],
  fileName = '',
  onAutoSync,
  onUploadCurrent,
  onUpdate
}) => {
  if (!isLoggedIn) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground">
        <Cloud className="h-4 w-4" />
        <span className="text-sm">登录后可使用云存储</span>
      </div>
    );
  }

  const handleUploadCurrent = async () => {
    if (!onUploadCurrent || currentRules.length === 0) {
      toast.error('没有可上传的规则');
      return;
    }
    
    if (!fileName) {
      toast.error('请先选择或创建一个大纲文件');
      return;
    }
    
    await onUploadCurrent(currentRules);
  };

  return (
    <div className="flex items-center gap-2">
      {/* 智能同步 */}
      {onAutoSync && (
        <Button
          variant="outline"
          size="sm"
          onClick={onAutoSync}
          disabled={isCloudLoading || isSyncing}
          className="gap-2"
        >
          {isSyncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          智能同步
        </Button>
      )}
      
      {/* 上传当前规则 */}
      {onUploadCurrent && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleUploadCurrent}
          disabled={isCloudLoading || isSyncing || currentRules.length === 0}
          className="gap-2"
        >
          {isCloudLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          上传当前规则
        </Button>
      )}
    </div>
  );
};

export default CloudSyncButtons;
