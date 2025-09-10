import React, { useState, useRef } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  Check,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface OutlineFileUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (title: string, content: string) => Promise<boolean>;
}

const OutlineFileUploadDialog: React.FC<OutlineFileUploadDialogProps> = ({
  open,
  onOpenChange,
  onUpload
}) => {
  const [fileName, setFileName] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when dialog closes
  React.useEffect(() => {
    if (!open) {
      setFileName('');
      setFileContent('');
      setLoading(false);
      setErrorMessage(null);
    }
  }, [open]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setLoading(true);
    setErrorMessage(null);
    
    try {
      const defaultFileName = file.name.split('.')[0] || '新建大纲';
      setFileName(defaultFileName);
      
      const content = await readFileContent(file);
      setFileContent(content);
    } catch (error) {
      console.error('文件读取错误:', error);
      setErrorMessage(`文件读取失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(new Error('文件读取失败'));
      reader.readAsText(file);
    });
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleConfirmUpload = async () => {
    if (!fileName.trim() || !fileContent.trim()) {
      setErrorMessage('标题和内容不能为空');
      return;
    }
    
    setLoading(true);
    try {
      const success = await onUpload(fileName.trim(), fileContent);
      if (success) {
        onOpenChange(false);
        toast.success('大纲文件上传成功');
      } else {
        setErrorMessage('上传失败，请重试');
      }
    } catch (error) {
      console.error('上传错误:', error);
      setErrorMessage(`上传失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>上传大纲文件</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            上传文本格式的大纲文件，支持 .txt、.md 等格式
          </p>
          
          <div className="flex justify-center py-8">
            <Button 
              onClick={handleUploadClick}
              variant="outline" 
              className="flex gap-2"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              选择文件
            </Button>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.doc,.docx"
              className="hidden"
              onChange={handleFileSelect}
              onClick={(e) => (e.currentTarget.value = '')} // 允许选择同一文件
            />
          </div>
          
          {errorMessage && (
            <div className="flex items-center gap-2 bg-destructive/10 text-destructive rounded-md p-3">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <p className="text-sm">{errorMessage}</p>
            </div>
          )}
          
          {fileContent && (
            <>
              <div className="space-y-2">
                <Label htmlFor="fileName">文件标题</Label>
                <Input
                  id="fileName"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="输入文件标题"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fileContent">文件内容</Label>
                <Textarea
                  id="fileContent"
                  value={fileContent}
                  onChange={(e) => setFileContent(e.target.value)}
                  placeholder="文件内容..."
                  className="min-h-[200px]"
                />
              </div>
            </>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button 
            onClick={handleConfirmUpload}
            disabled={!fileName.trim() || !fileContent.trim() || loading}
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
            确认上传
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OutlineFileUploadDialog;