
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Loader2,
  RefreshCw
} from 'lucide-react';
import { OutlineFile, OutlineRule } from '@/types/outline';
import { OutlineFileService } from '@/services/OutlineFileService';
import { toast } from 'sonner';

interface CloudSyncButtonsProps {
  isLoggedIn: boolean;
  isCloudLoading: boolean;
  isSyncing: boolean;
  currentRules?: OutlineRule[];
  fileName?: string;
  onAutoSync?: () => Promise<void>;
  onUpdate?: () => void;
}

const CloudSyncButtons: React.FC<CloudSyncButtonsProps> = ({
  isLoggedIn,
  isCloudLoading,
  isSyncing,
  currentRules = [],
  fileName = '',
  onAutoSync,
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

  return (
    <div className="flex items-center gap-2">
      {/* 智能自动同步 */}
      {onAutoSync && (
        <Button
          variant="outline"
          size="sm"
          onClick={onAutoSync}
          disabled={isCloudLoading || isSyncing}
          className="gap-2"
        >
          {isCloudLoading || isSyncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          智能同步
        </Button>
      )}
    </div>
  );
};

export default CloudSyncButtons;
