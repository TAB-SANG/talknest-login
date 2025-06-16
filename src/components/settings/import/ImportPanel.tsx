
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, Book, Database, FileBadge, FileText } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from '../ImportDialog';  // Fixed import path
import { ImportContextType } from './types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import ImportSourceOption from './components/ImportSourceOption';
import SelectedFileDisplay from './components/SelectedFileDisplay';
import { useContextInfo } from './hooks/useContextInfo';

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
  const [isTagFilesDialogOpen, setIsTagFilesDialogOpen] = useState(false);
  
  const { getImportTargetTitle, canImportFromKnowledgeBase, canImportFromTagFiles } = useContextInfo(importTarget);
  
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
    if (!canImportFromKnowledgeBase()) {
      toast.error('只有标签维度上下文可以从知识库导入');
      return;
    }
    setIsKnowledgeBaseDialogOpen(true);
    setIsOpen(false);
  };

  // 打开标签维度文件导入对话框
  const handleOpenTagFilesDialog = () => {
    // 检查标签维度文件是否存在
    const tagFiles = TagDimensionsFileService.getFileCount();
    if (tagFiles === 0) {
      toast.error('暂无标签维度文件可供导入');
      return;
    }
    setIsTagFilesDialogOpen(true);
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
            <ImportSourceOption 
              icon={FileText} 
              title="本地文件"
              description="从您的电脑导入文本文件"
              onClick={() => {
                const fileInput = document.getElementById('file-upload');
                if (fileInput) fileInput.click();
              }}
            />

            {/* 小说库导入选项 */}
            <ImportSourceOption 
              icon={Book} 
              title="小说库"
              description="从您的小说库导入章节或摘要"
              onClick={handleOpenNovelDialog}
            />
            
            {/* 导入来源选项3：根据目标类型显示不同的导入选项 */}
            {canImportFromKnowledgeBase() ? (
              // 标签维度上下文可以从知识库导入
              <ImportSourceOption 
                icon={Database} 
                title="知识库"
                description="从标签维度知识库导入内容"
                onClick={handleOpenKnowledgeBaseDialog}
              />
            ) : (
              // 写作和摘要上下文可以从标签维度文件导入
              <ImportSourceOption 
                icon={FileBadge} 
                title="标签维度文件"
                description="从您生成的标签维度文件导入内容"
                onClick={handleOpenTagFilesDialog}
              />
            )}
          </div>
          
          {/* 已选择文件的显示区域 */}
          {selectedFile && (
            <SelectedFileDisplay 
              file={selectedFile} 
              onClear={() => setSelectedFile(null)} 
            />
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
          
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".txt,.md,.text"
            onChange={handleFileChange}
          />
        </DialogContent>
      </Dialog>

      {/* 小说库导入对话框 */}
      <ImportDialog 
        open={isNovelDialogOpen}
        onOpenChange={setIsNovelDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
        dialogType="novel"
      />

      {/* 知识库导入对话框 */}
      <ImportDialog 
        open={isKnowledgeBaseDialogOpen}
        onOpenChange={setIsKnowledgeBaseDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
        dialogType="knowledgeBase"
      />

      {/* 标签维度文件导入对话框 */}
      <ImportDialog 
        open={isTagFilesDialogOpen}
        onOpenChange={setIsTagFilesDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
        dialogType="tagFiles"
      />
    </>
  );
};

export default ImportPanel;
