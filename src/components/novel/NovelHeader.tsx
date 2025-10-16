
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Database, 
  LogIn, 
  Trash2, 
  FolderOpen, 
  Download, 
  Upload,
  Settings,
  RefreshCw
} from 'lucide-react';
import DataRecoveryDialog from './DataRecoveryDialog';

interface NovelHeaderProps {
  title: string;
  isLoading: boolean;
  isUserLoggedIn: boolean;
  onLoadFromCloud: () => void;
  onClearLocalData: () => void;
  onLogin: () => void;
  onLoadFromFiles?: () => void;
  onExportNovels?: () => void;
  onImportNovels?: () => void;
  onEnableFileSystem?: () => void;
  isFileSystemEnabled?: boolean;
  onRestoreFromBackup?: () => boolean;
}

const NovelHeader = ({
  title,
  isLoading,
  isUserLoggedIn,
  onLoadFromCloud,
  onClearLocalData,
  onLogin,
  onLoadFromFiles,
  onExportNovels,
  onImportNovels,
  onEnableFileSystem,
  isFileSystemEnabled,
  onRestoreFromBackup
}: NovelHeaderProps) => {
  return (
    <div className="bg-white border-b">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <Database className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 数据恢复按钮 */}
            {onRestoreFromBackup && (
              <DataRecoveryDialog onRestore={onRestoreFromBackup}>
                <Button variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  数据恢复
                </Button>
              </DataRecoveryDialog>
            )}

            {/* 云端操作 */}
            {isUserLoggedIn ? (
              <Button
                onClick={onLoadFromCloud}
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                <Cloud className="h-4 w-4 mr-2" />
                {isLoading ? '加载中...' : '从云端加载'}
              </Button>
            ) : (
              <Button onClick={onLogin} variant="outline" size="sm">
                <LogIn className="h-4 w-4 mr-2" />
                登录
              </Button>
            )}

            {/* 文件系统操作 */}
            {isFileSystemEnabled ? (
              <>
                <Button
                  onClick={onLoadFromFiles}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  从文件加载
                </Button>
                <Button
                  onClick={onExportNovels}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  导出
                </Button>
                <Button
                  onClick={onImportNovels}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  导入
                </Button>
              </>
            ) : (
              <Button
                onClick={onEnableFileSystem}
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                <Settings className="h-4 w-4 mr-2" />
                启用文件系统
              </Button>
            )}

            {/* 清除数据 */}
            <Button
              onClick={onClearLocalData}
              disabled={isLoading}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              清除本地数据
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NovelHeader;
