
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  CloudUpload, 
  CloudDownload, 
  Loader2,
  Upload,
  Download,
  RefreshCw
} from 'lucide-react';
import { OutlineFile } from '@/types/outline';

interface CloudSyncButtonsProps {
  isLoggedIn: boolean;
  isCloudLoading: boolean;
  isSyncing: boolean;
  localOutlines: OutlineFile[];
  selectedFile?: OutlineFile | null;
  onUploadToCloud: (file: OutlineFile) => Promise<void>;
  onLoadFromCloud: () => Promise<void>;
  onSyncAllToCloud: () => Promise<void>;
}

const CloudSyncButtons: React.FC<CloudSyncButtonsProps> = ({
  isLoggedIn,
  isCloudLoading,
  isSyncing,
  localOutlines,
  selectedFile,
  onUploadToCloud,
  onLoadFromCloud,
  onSyncAllToCloud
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
      {/* 上传当前文件到云端 */}
      {selectedFile && !selectedFile.isCloudFile && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onUploadToCloud(selectedFile)}
          disabled={isCloudLoading}
          className="gap-2"
        >
          {isCloudLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CloudUpload className="h-4 w-4" />
          )}
          上传到云端
        </Button>
      )}

      {/* 从云端加载 */}
      <Button
        variant="outline"
        size="sm"
        onClick={onLoadFromCloud}
        disabled={isCloudLoading}
        className="gap-2"
      >
        {isCloudLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CloudDownload className="h-4 w-4" />
        )}
        从云端加载
      </Button>

      {/* 批量同步本地文件到云端 */}
      {localOutlines.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          onClick={onSyncAllToCloud}
          disabled={isSyncing}
          className="gap-2"
        >
          {isSyncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          批量同步
        </Button>
      )}
    </div>
  );
};

export default CloudSyncButtons;
