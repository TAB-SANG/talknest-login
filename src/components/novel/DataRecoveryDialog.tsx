
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RefreshCw, Database, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface DataRecoveryDialogProps {
  onRestore: () => boolean;
  children: React.ReactNode;
}

const DataRecoveryDialog = ({ onRestore, children }: DataRecoveryDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      const success = onRestore();
      if (success) {
        setIsOpen(false);
        toast.success('数据恢复成功');
      } else {
        toast.error('没有找到可恢复的数据');
      }
    } catch (error) {
      console.error('数据恢复失败:', error);
      toast.error('数据恢复失败');
    } finally {
      setIsRestoring(false);
    }
  };

  const checkBackupInfo = () => {
    const backupTime = localStorage.getItem('novels_backup_timestamp');
    const finalBackupTime = localStorage.getItem('novels_final_backup_timestamp');
    const premergeBackupTime = localStorage.getItem('novels_premerge_backup_timestamp');

    return {
      hasBackup: !!(backupTime || finalBackupTime || premergeBackupTime),
      backupTime,
      finalBackupTime,
      premergeBackupTime
    };
  };

  const backupInfo = checkBackupInfo();

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            数据恢复
          </DialogTitle>
          <DialogDescription>
            检测到小说数据可能丢失，可以尝试从备份恢复数据。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {backupInfo.hasBackup ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-green-600">
                <Database className="h-4 w-4" />
                <span className="text-sm font-medium">发现可用备份</span>
              </div>
              
              <div className="text-xs text-muted-foreground space-y-1">
                {backupInfo.finalBackupTime && (
                  <div>最终备份: {new Date(backupInfo.finalBackupTime).toLocaleString()}</div>
                )}
                {backupInfo.premergeBackupTime && (
                  <div>合并前备份: {new Date(backupInfo.premergeBackupTime).toLocaleString()}</div>
                )}
                {backupInfo.backupTime && (
                  <div>常规备份: {new Date(backupInfo.backupTime).toLocaleString()}</div>
                )}
              </div>

              <Button 
                onClick={handleRestore}
                disabled={isRestoring}
                className="w-full"
              >
                {isRestoring ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    恢复中...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4 mr-2" />
                    恢复数据
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-yellow-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm font-medium">没有找到本地备份</span>
              </div>
              
              <p className="text-xs text-muted-foreground">
                建议尝试从云端加载数据，或检查是否启用了文件系统存储。
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DataRecoveryDialog;
