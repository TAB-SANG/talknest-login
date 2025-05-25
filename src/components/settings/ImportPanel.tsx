import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, X, Book, FileText, Database, FileBadge, Settings } from 'lucide-react';
import { toast } from 'sonner';
import ImportDialog from './ImportDialog';
import { ImportContextType } from './import/types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import { OutlineFileService } from '@/services/OutlineFileService';
import ImportSourceOption from './import/components/ImportSourceOption';
import SelectedFileDisplay from './import/components/SelectedFileDisplay';
import { useContextInfo } from './import/hooks/useContextInfo';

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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importTarget, setImportTarget] = useState<ImportContextType>('tagsContext');
  const [isNovelDialogOpen, setIsNovelDialogOpen] = useState(false);
  const [isKnowledgeBaseDialogOpen, setIsKnowledgeBaseDialogOpen] = useState(false);
  const [isTagFilesDialogOpen, setIsTagFilesDialogOpen] = useState(false);
  const [isOutlineFilesDialogOpen, setIsOutlineFilesDialogOpen] = useState(false);
  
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
        case 'outlineContext':
          setOutlineContext(fileContent);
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
  const handleOpenOutlineFilesDialog = async () => {
    try {
      const files = await OutlineFileService.loadLocalFiles();
      const outlineFiles = files.filter(file => file.isGeneratedOutline);
      if (outlineFiles.length === 0) {
        toast.error('暂无生成的大纲文件可供导入');
        return;
      }
      setIsOutlineFilesDialogOpen(true);
      setIsOpen(false);
    } catch (error) {
      console.error('检查大纲文件失败:', error);
      toast.error('检查大纲文件失败');
    }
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
      case 'outlineContext':
        setOutlineContext(content);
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
      case 'outlineContext':
        return '大纲上下文';
      default:
        return '上下文';
    }
  };

  // 获取第三个导入选项
  const getThirdImportOption = () => {
    switch (importTarget) {
      case 'tagsContext':
        return {
          icon: Database,
          title: '知识库',
          description: '从标签维度知识库导入内容',
          onClick: handleOpenKnowledgeBaseDialog
        };
      case 'writingContext':
        return {
          icon: FileBadge,
          title: '标签维度文件',
          description: '从您生成的标签维度文件导入内容',
          onClick: handleOpenTagFilesDialog
        };
      case 'summaryContext':
        return null; // 摘要AI只能从小说库导入
      case 'outlineContext':
        return null; // 大纲AI只能从规则库导入
      default:
        return null;
    }
  };

  // 获取写作AI的第三个选项（大纲文件）
  const getFourthImportOption = () => {
    if (importTarget === 'writingContext') {
      return {
        icon: Settings,
        title: '大纲文件',
        description: '从您生成的大纲文件导入内容',
        onClick: handleOpenOutlineFilesDialog
      };
    }
    return null;
  };

  const thirdOption = getThirdImportOption();
  const fourthOption = getFourthImportOption();

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogTitle>导入到{getImportTargetTitle()}</DialogTitle>
          <DialogDescription>
            选择导入来源
          </DialogDescription>
          
          <div className={`mt-6 grid grid-cols-1 gap-4 ${
            importTarget === 'writingContext' ? 'md:grid-cols-2 lg:grid-cols-4' : 
            (thirdOption ? 'md:grid-cols-3' : 'md:grid-cols-2')
          }`}>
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
            
            {/* 第三个导入选项 */}
            {thirdOption && (
              <ImportSourceOption 
                icon={thirdOption.icon} 
                title={thirdOption.title}
                description={thirdOption.description}
                onClick={thirdOption.onClick}
              />
            )}

            {/* 第四个导入选项（仅写作AI） */}
            {fourthOption && (
              <ImportSourceOption 
                icon={fourthOption.icon} 
                title={fourthOption.title}
                description={fourthOption.description}
                onClick={fourthOption.onClick}
              />
            )}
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
    </>
  );
};

export default ImportPanel;
