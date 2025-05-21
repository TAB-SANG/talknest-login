
import React from 'react';
import { FileText, Book, Database, FileBadge } from 'lucide-react';
import { toast } from 'sonner';
import { ImportContextType } from '../types';
import { TagDimensionsFileService } from '@/services/TagDimensionsFileService';
import ImportSourceOption from './ImportSourceOption';

interface ImportOptionsProps {
  handleOpenNovelDialog: () => void;
  handleOpenKnowledgeBaseDialog: () => void;
  handleOpenTagFilesDialog: () => void;
  canImportFromKnowledgeBase: () => boolean;
  canImportFromTagFiles: () => boolean;
}

const ImportOptions: React.FC<ImportOptionsProps> = ({
  handleOpenNovelDialog,
  handleOpenKnowledgeBaseDialog,
  handleOpenTagFilesDialog,
  canImportFromKnowledgeBase,
  canImportFromTagFiles
}) => {
  const handleFileInputClick = () => {
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.click();
  };

  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 本地文件导入选项 */}
      <ImportSourceOption 
        icon={FileText} 
        title="本地文件"
        description="从您的电脑导入文本文件"
        onClick={handleFileInputClick}
      />

      {/* 小说库导入选项 */}
      <ImportSourceOption 
        icon={Book} 
        title="小说库"
        description="从您的小说库导入章节或摘要"
        onClick={handleOpenNovelDialog}
      />
      
      {/* 根据目标类型显示不同的导入选项 */}
      {canImportFromKnowledgeBase() ? (
        // 标签维度上下文可以从知识库导入
        <ImportSourceOption 
          icon={Database} 
          title="知识库"
          description="从标签维度知识库导入内容"
          onClick={handleOpenKnowledgeBaseDialog}
        />
      ) : canImportFromTagFiles() ? (
        // 写作和摘要上下文可以从标签维度文件导入
        <ImportSourceOption 
          icon={FileBadge} 
          title="标签维度文件"
          description="从您生成的标签维度文件导入内容"
          onClick={handleOpenTagFilesDialog}
        />
      ) : null}
    </div>
  );
};

export default ImportOptions;
