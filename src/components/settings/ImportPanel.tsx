
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';

interface ImportPanelProps {
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
}

const ImportPanel = ({ 
  setTagsContext,
  setWritingContext,
  setSummaryContext 
}: ImportPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importTarget, setImportTarget] = useState<'tagsContext' | 'writingContext' | 'summaryContext'>('tagsContext');
  
  // 触发导入面板打开
  React.useEffect(() => {
    const trigger = document.getElementById('import-panel-trigger');
    if (trigger) {
      const originalClick = trigger.onclick;
      trigger.onclick = () => {
        setIsOpen(true);
      };
      
      return () => {
        trigger.onclick = originalClick;
      };
    }
  }, []);
  
  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };
  
  // 处理文件导入
  const handleImport = async () => {
    if (!selectedFile) {
      toast.error('请先选择文件');
      return;
    }
    
    try {
      const fileContent = await selectedFile.text();
      
      switch (importTarget) {
        case 'tagsContext':
          setTagsContext(fileContent);
          break;
        case 'writingContext':
          setWritingContext(fileContent);
          break;
        case 'summaryContext':
          setSummaryContext(fileContent);
          break;
      }
      
      toast.success('导入成功');
      setIsOpen(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('导入文件失败:', error);
      toast.error('导入文件失败');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogTitle>导入文件内容</DialogTitle>
        <DialogDescription>
          选择一个文本文件，将其内容导入到上下文环境中
        </DialogDescription>
        
        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">导入目标</label>
            <select 
              className="w-full p-2 border rounded"
              value={importTarget}
              onChange={(e) => setImportTarget(e.target.value as 'tagsContext' | 'writingContext' | 'summaryContext')}
            >
              <option value="tagsContext">标签维度上下文</option>
              <option value="writingContext">写作上下文</option>
              <option value="summaryContext">摘要上下文</option>
            </select>
          </div>
          
          <div className="border-2 border-dashed border-gray-300 rounded-md p-6 flex flex-col items-center">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              accept=".txt,.md,.text"
              onChange={handleFileChange}
            />
            {!selectedFile ? (
              <>
                <Upload className="h-10 w-10 text-gray-400" />
                <p className="mt-2 text-sm text-gray-500">
                  点击或拖拽文件到此区域
                </p>
                <label
                  htmlFor="file-upload"
                  className="mt-4 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 cursor-pointer"
                >
                  选择文件
                </label>
              </>
            ) : (
              <div className="w-full">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate max-w-[200px]">
                    {selectedFile.name}
                  </span>
                  <button 
                    onClick={() => setSelectedFile(null)}
                    className="p-1 hover:bg-gray-100 rounded"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              取消
            </Button>
            <Button onClick={handleImport} disabled={!selectedFile}>
              导入
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImportPanel;
