
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Book, Database, FileBadge, FileText } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from './ImportDialog';
import { ImportContextType } from './import/types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';

interface ImportPanelProps {
  setTagsContext: (value: string) => void;
  setWritingContext: (value: string) => void;
  setSummaryContext: (value: string) => void;
  setOutlineContext: (value: string) => void;
}

const ImportPanel = ({ 
  setTagsContext,
  setWritingContext,
  setSummaryContext,
  setOutlineContext
}: ImportPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [importTarget, setImportTarget] = useState<ImportContextType>('tagsContext');
  const [isNovelDialogOpen, setIsNovelDialogOpen] = useState(false);
  const [isKnowledgeBaseDialogOpen, setIsKnowledgeBaseDialogOpen] = useState(false);
  const [isTagFilesDialogOpen, setIsTagFilesDialogOpen] = useState(false);
  const [isOutlineFilesDialogOpen, setIsOutlineFilesDialogOpen] = useState(false);
  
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
          { type: 'outlineFiles', icon: FileText, title: '大纲文件', description: '从大纲库的生成文件导入内容', handler: handleOpenOutlineFilesDialog }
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
    </>
  );
};

export default ImportPanel;
