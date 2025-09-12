import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, X, Book, FileText, Database, FileBadge } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from './ImportDialog';
import { ImportContextType } from './import/types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { formatLocalFileImport } from '@/utils/importFormatter';

interface ImportPanelProps {
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  setOutlineContext: (value: string) => void;
  setPolishContext: (value: string) => void;
}

const ImportPanel = ({ 
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  setOutlineContext,
  setPolishContext
}: ImportPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importTarget, setImportTarget] = useState<ImportContextType>('tagsContext');
  const [isNovelDialogOpen, setIsNovelDialogOpen] = useState(false);
  const [isKnowledgeBaseDialogOpen, setIsKnowledgeBaseDialogOpen] = useState(false);
  const [isTagFilesDialogOpen, setIsTagFilesDialogOpen] = useState(false);
  const [isOutlineFilesDialogOpen, setIsOutlineFilesDialogOpen] = useState(false);
  const [isChapterOutlineFilesDialogOpen, setIsChapterOutlineFilesDialogOpen] = useState(false);
  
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
  
  // 处理文件导入 - 使用格式化函数
  const handleFileImport = async () => {
    if (!selectedFile) {
      toast.error('请先选择文件');
      return;
    }
    
    try {
      const fileContent = await selectedFile.text();
      
      // 使用格式化函数生成规范的导入内容
      const formattedContent = formatLocalFileImport(selectedFile.name, fileContent);
      
      switch (importTarget) {
        case 'tagsContext':
          setTagsContext(formattedContent);
          break;
        case 'writingContext':
          setWritingContext(formattedContent);
          break;
        case 'summaryContext':
          setSummaryContext(formattedContent);
          break;
        case 'outlineContext':
          setOutlineContext(formattedContent);
          break;
        case 'polishContext':
          setPolishContext(formattedContent);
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

  // 打开大纲文件导入对话框
  const handleOpenOutlineFilesDialog = () => {
    setIsOutlineFilesDialogOpen(true);
    setIsOpen(false);
  };

  // 打开章纲文件导入对话框
  const handleOpenChapterOutlineFilesDialog = () => {
    setIsChapterOutlineFilesDialogOpen(true);
    setIsOpen(false);
  };

  // 处理从各种来源导入的内容
  const handleImportFromSource = (content: string, type: ImportContextType) => {
    console.log('导入内容到:', type, '内容长度:', content.length);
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
      case 'outlineContext':
        setOutlineContext(content);
        break;
    }
  };

  // 获取导入目标的标题
  const getTargetTitle = () => {
    switch (importTarget) {
      case 'tagsContext':
        return '标签维度上下文';
      case 'writingContext':
        return '写作上下文';
      case 'summaryContext':
        return '摘要上下文';
      case 'outlineContext':
        return '大纲上下文';
      default:
        return '上下文';
    }
  };

  // 根据导入目标获取可用的导入选项
  const getImportOptions = () => {
    switch (importTarget) {
      case 'tagsContext':
        return [
          { type: 'novel', icon: Book, title: '小说库', description: '从您的小说库导入章节或摘要', handler: handleOpenNovelDialog },
          { type: 'knowledge', icon: Database, title: '知识库', description: '从标签维度知识库导入内容', handler: handleOpenKnowledgeBaseDialog }
        ];
      case 'writingContext':
        return [
          { type: 'novel', icon: Book, title: '小说库', description: '从您的小说库导入章节或摘要', handler: handleOpenNovelDialog },
          { type: 'tagFiles', icon: FileBadge, title: '标签维度文件', description: '从您生成的标签维度文件导入内容', handler: handleOpenTagFilesDialog },
          { type: 'outlineFiles', icon: FileText, title: '大纲文件', description: '从大纲库的生成文件导入内容', handler: handleOpenOutlineFilesDialog },
          { type: 'chapterOutlineFiles', icon: FileText, title: '章纲文件', description: '从章纲文件库导入内容', handler: handleOpenChapterOutlineFilesDialog }
        ];
      case 'summaryContext':
        return [
          { type: 'novel', icon: Book, title: '小说库', description: '从您的小说库导入章节或摘要', handler: handleOpenNovelDialog }
        ];
      case 'outlineContext':
        return [
          { type: 'outlineRules', icon: Database, title: '大纲规则库', description: '从大纲规则库导入规则', handler: handleOpenOutlineFilesDialog }
        ];
      default:
        return [];
    }
  };

  const importOptions = getImportOptions();

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>导入到{getTargetTitle()}</DialogTitle>
          <DialogDescription>
            选择导入来源
          </DialogDescription>
          
          <div className={`mt-6 grid grid-cols-1 gap-4 ${importOptions.length > 1 ? `md:grid-cols-${Math.min(importOptions.length, 3)}` : ''}`}>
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
            
            {/* 动态导入选项 */}
            {importOptions.map((option) => (
              <div 
                key={option.type}
                className="border rounded-lg p-4 flex flex-col items-center justify-center gap-2 hover:bg-accent transition-colors cursor-pointer"
                onClick={option.handler}
              >
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <option.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">{option.title}</h3>
                <p className="text-xs text-center text-muted-foreground">
                  {option.description}
                </p>
              </div>
            ))}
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

      {/* 大纲文件导入对话框 */}
      <ImportDialog 
        open={isOutlineFilesDialogOpen}
        onOpenChange={setIsOutlineFilesDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
        dialogType="outlineFiles"
      />

      {/* 章纲文件导入对话框 */}
      <ImportDialog 
        open={isChapterOutlineFilesDialogOpen}
        onOpenChange={setIsChapterOutlineFilesDialogOpen}
        onImportForContext={handleImportFromSource}
        targetContext={importTarget}
        dialogType="chapterOutlineFiles"
      />
    </>
  );
};

export default ImportPanel;
