
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, X, Book, FileText, Database } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from './ImportDialog';
import { ImportContextType } from './import/types';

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
  const [importTarget, setImportTarget] = useState<ImportContextType>('tagsContext');
  const [isNovelDialogOpen, setIsNovelDialogOpen] = useState(false);
  const [isKnowledgeBaseDialogOpen, setIsKnowledgeBaseDialogOpen] = useState(false);
  
  // 触发导入面板打开
  useEffect(() => {
    const trigger = document.getElementById('import-panel-trigger');
    if (trigger) {
      const originalClick = trigger.onclick;
      trigger.onclick = () => {
        // 从自定义事件属性中读取目标类型
        const targetAttr = trigger.getAttribute('data-target') as ImportContextType;
        if (targetAttr) {
          setImportTarget(targetAttr);
        }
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
  const handleFileImport = async () => {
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

  // 打开小说库导入对话框
  const handleOpenNovelDialog = () => {
    setIsNovelDialogOpen(true);
    setIsOpen(false);
  };

  // 打开知识库导入对话框
  const handleOpenKnowledgeBaseDialog = () => {
    // 只有当目标是标签维度上下文时才能从知识库导入
    if (importTarget !== 'tagsContext') {
      toast.error('只有标签维度上下文可以从知识库导入');
      return;
    }
    setIsKnowledgeBaseDialogOpen(true);
    setIsOpen(false);
  };

  // 处理从小说库或知识库导入的内容
  const handleImportFromSource = (content: string, type: ImportContextType) => {
    switch (type) {
      case 'tagsContext':
        setTagsContext(content);
        break;
      case 'writingContext':
        setWritingContext(content);
        break;
      case 'summaryContext':
        setSummaryContext(content);
        break;
    }
  };

  // 获取导入目标的标题
  const getImportTargetTitle = () => {
    switch (importTarget) {
      case 'tagsContext':
        return '标签维度上下文';
      case 'writingContext':
        return '写作上下文';
      case 'summaryContext':
        return '摘要上下文';
      default:
        return '上下文';
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>导入到{getImportTargetTitle()}</DialogTitle>
          <DialogDescription>
            选择导入来源
          </DialogDescription>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 本地文件导入选项 */}
            <div 
              className="border rounded-lg p-4 flex flex-col items-center justify-center gap-2 hover:bg-accent transition-colors cursor-pointer"
              onClick={() => {
                const fileInput = document.getElementById('file-upload');
                if (fileInput) fileInput.click();
              }}
            >
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">本地文件</h3>
              <p className="text-xs text-center text-muted-foreground">
                从您的电脑导入文本文件
              </p>
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".txt,.md,.text"
                onChange={handleFileChange}
              />
            </div>
            
            {/* 小说库导入选项 */}
            <div 
              className="border rounded-lg p-4 flex flex-col items-center justify-center gap-2 hover:bg-accent transition-colors cursor-pointer"
              onClick={handleOpenNovelDialog}
            >
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Book className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">小说库</h3>
              <p className="text-xs text-center text-muted-foreground">
                从您的小说库导入章节或摘要
              </p>
            </div>
            
            {/* 知识库导入选项 - 仅当导入目标是标签维度上下文时可用 */}
            <div 
              className={`border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-colors ${
                importTarget === 'tagsContext' 
                  ? 'hover:bg-accent cursor-pointer' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
              onClick={handleOpenKnowledgeBaseDialog}
            >
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Database className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">知识库</h3>
              <p className="text-xs text-center text-muted-foreground">
                从标签维度知识库导入内容
              </p>
              {importTarget !== 'tagsContext' && (
                <p className="text-xs text-red-500">
                  仅适用于标签维度上下文
                </p>
              )}
            </div>
          </div>
          
          {/* 已选择文件的显示区域 */}
          {selectedFile && (
            <div className="mt-4 p-3 border rounded-md">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium truncate max-w-[200px]">
                  已选择: {selectedFile.name}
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
          
          {/* 底部操作按钮 */}
          {selectedFile && (
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                取消
              </Button>
              <Button 
                onClick={handleFileImport} 
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                导入文件
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 小说库导入对话框 */}
      <ImportDialog 
        open={isNovelDialogOpen}
        onOpenChange={setIsNovelDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
      />
    </>
  );
};

export default ImportPanel;
