
import React from 'react';
import { Button } from '@/components/ui/button';
import { NetworkStatus } from '@/components/common/NetworkStatus';
import { 
  Cloud, 
  Download, 
  Upload, 
  Loader2, 
  LogIn, 
  RefreshCw, 
  Trash2,
  Save,
  FolderOpen
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface NovelHeaderProps {
  title: string;
  isLoading?: boolean;
  isUserLoggedIn?: boolean;
  onLoadFromCloud?: () => void;
  onClearLocalData?: () => void;
  onLogin?: () => void;
  // 文件系统相关功能
  onSaveToFiles?: () => void;
  onLoadFromFiles?: () => void;
  onExportNovels?: () => void;
  onImportNovels?: () => void;
  isFileSystemEnabled?: boolean;
  onEnableFileSystem?: () => void;
}

const NovelHeader = ({
  title,
  isLoading = false,
  isUserLoggedIn = false,
  onLoadFromCloud,
  onClearLocalData,
  onLogin,
  onSaveToFiles,
  onLoadFromFiles,
  onExportNovels,
  onImportNovels,
  isFileSystemEnabled = false,
  onEnableFileSystem
}: NovelHeaderProps) => {
  return (
    <header className="bg-white border-b py-4">
      <div className="max-w-screen-xl mx-auto px-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-purple-600">{title}</h1>
        
        <div className="flex items-center gap-4">
          <NetworkStatus />
          
          <div className="flex items-center gap-2">
            {/* 文件系统相关操作 */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline"
                  className="flex items-center gap-1"
                  disabled={isLoading}
                >
                  <FolderOpen className="h-4 w-4" />
                  文件操作
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>本地文件操作</DropdownMenuLabel>
                
                {!isFileSystemEnabled && onEnableFileSystem && (
                  <DropdownMenuItem onClick={onEnableFileSystem}>
                    <Save className="h-4 w-4 mr-2" />
                    启用文件系统
                  </DropdownMenuItem>
                )}
                
                {isFileSystemEnabled && (
                  <>
                    {onSaveToFiles && (
                      <DropdownMenuItem onClick={onSaveToFiles}>
                        <Save className="h-4 w-4 mr-2" />
                        保存到文件系统
                      </DropdownMenuItem>
                    )}
                    {onLoadFromFiles && (
                      <DropdownMenuItem onClick={onLoadFromFiles}>
                        <FolderOpen className="h-4 w-4 mr-2" />
                        从文件系统加载
                      </DropdownMenuItem>
                    )}
                  </>
                )}
                
                <DropdownMenuSeparator />
                
                {onExportNovels && (
                  <DropdownMenuItem onClick={onExportNovels}>
                    <Download className="h-4 w-4 mr-2" />
                    导出备份文件
                  </DropdownMenuItem>
                )}
                
                {onImportNovels && (
                  <DropdownMenuItem onClick={onImportNovels}>
                    <Upload className="h-4 w-4 mr-2" />
                    导入备份文件
                  </DropdownMenuItem>
                )}
                
                {onClearLocalData && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={onClearLocalData}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      清除本地数据
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* 云端操作 */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant={isUserLoggedIn ? "outline" : "default"}
                  className="flex items-center gap-1"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Cloud className="h-4 w-4" />
                  )}
                  {isUserLoggedIn ? "云端操作" : "未登录"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isUserLoggedIn ? (
                  <>
                    <DropdownMenuLabel>云端数据操作</DropdownMenuLabel>
                    {onLoadFromCloud && (
                      <DropdownMenuItem onClick={onLoadFromCloud}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        从云端加载
                      </DropdownMenuItem>
                    )}
                  </>
                ) : (
                  <>
                    <DropdownMenuLabel>云端功能</DropdownMenuLabel>
                    {onLogin && (
                      <DropdownMenuItem onClick={onLogin}>
                        <LogIn className="h-4 w-4 mr-2" />
                        登录账号
                      </DropdownMenuItem>
                    )}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NovelHeader;
