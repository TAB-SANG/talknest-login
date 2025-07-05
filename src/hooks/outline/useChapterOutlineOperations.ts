import { useState, useEffect } from 'react';
import { ChapterOutlineFile } from '@/types/outline';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';
import { toast } from 'sonner';

export const useChapterOutlineOperations = () => {
  const [files, setFiles] = useState<ChapterOutlineFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 加载所有章纲文件
  const loadFiles = () => {
    try {
      const allFiles = ChapterOutlineService.getSortedFiles();
      setFiles(allFiles);
      console.log('加载章纲文件:', allFiles.length, '个');
    } catch (error) {
      console.error('加载章纲文件失败:', error);
      toast.error('加载章纲文件失败');
    }
  };

  // 初始化时加载文件
  useEffect(() => {
    loadFiles();
    
    // 监听章纲文件保存事件
    const handleChapterOutlineSaved = () => {
      loadFiles();
    };
    
    window.addEventListener('chapter-outline-saved', handleChapterOutlineSaved);
    
    return () => {
      window.removeEventListener('chapter-outline-saved', handleChapterOutlineSaved);
    };
  }, []);

  // 选择文件
  const selectFile = (fileId: string) => {
    setSelectedFileId(fileId);
  };

  // 创建新文件
  const createFile = (name: string, sourceOutlineId?: string, sourceOutlineName?: string) => {
    try {
      const newFile = ChapterOutlineService.saveFile(name, sourceOutlineId, sourceOutlineName);
      if (newFile) {
        loadFiles();
        setSelectedFileId(newFile.id);
        toast.success('创建章纲文件成功');
        return newFile;
      } else {
        toast.error('创建章纲文件失败');
        return null;
      }
    } catch (error) {
      console.error('创建章纲文件失败:', error);
      toast.error('创建章纲文件失败');
      return null;
    }
  };

  // 删除文件
  const deleteFile = (fileId: string) => {
    try {
      const success = ChapterOutlineService.deleteFile(fileId);
      if (success) {
        loadFiles();
        if (selectedFileId === fileId) {
          setSelectedFileId(null);
        }
        toast.success('删除章纲文件成功');
        return true;
      } else {
        toast.error('删除章纲文件失败');
        return false;
      }
    } catch (error) {
      console.error('删除章纲文件失败:', error);
      toast.error('删除章纲文件失败');
      return false;
    }
  };

  // 重命名文件
  const renameFile = (fileId: string, newName: string) => {
    try {
      const success = ChapterOutlineService.renameFile(fileId, newName);
      if (success) {
        loadFiles();
        toast.success('重命名章纲文件成功');
        return true;
      } else {
        toast.error('重命名章纲文件失败');
        return false;
      }
    } catch (error) {
      console.error('重命名章纲文件失败:', error);
      toast.error('重命名章纲文件失败');
      return false;
    }
  };

  // 更新章节
  const updateChapter = (fileId: string, chapterId: string, updatedChapter: any) => {
    try {
      const success = ChapterOutlineService.updateChapter(fileId, chapterId, updatedChapter);
      if (success) {
        loadFiles();
        toast.success('更新章节成功');
        return true;
      } else {
        toast.error('更新章节失败');
        return false;
      }
    } catch (error) {
      console.error('更新章节失败:', error);
      toast.error('更新章节失败');
      return false;
    }
  };

  // 删除章节
  const deleteChapter = (fileId: string, chapterId: string) => {
    try {
      const success = ChapterOutlineService.deleteChapter(fileId, chapterId);
      if (success) {
        loadFiles();
        toast.success('删除章节成功');
        return true;
      } else {
        toast.error('删除章节失败');
        return false;
      }
    } catch (error) {
      console.error('删除章节失败:', error);
      toast.error('删除章节失败');
      return false;
    }
  };

  // 更新文本内容的处理函数
  const updateTextContent = (fileId: string, textContent: string) => {
    const success = ChapterOutlineService.updateTextContent(fileId, textContent);
    if (success) {
      loadFiles();
      return true;
    }
    return false;
  };

  // 获取选中的文件
  const getSelectedFile = (): ChapterOutlineFile | null => {
    if (!selectedFileId) return null;
    return files.find(file => file.id === selectedFileId) || null;
  };

  // 导出章纲为文本
  const exportChapterOutline = (fileId: string) => {
    try {
      const file = ChapterOutlineService.getFileById(fileId);
      if (!file) {
        toast.error('文件不存在');
        return;
      }

      let content = `章纲文件: ${file.name}\n`;
      content += `创建时间: ${new Date(file.createdAt).toLocaleString()}\n`;
      content += `总章数: ${file.totalChapters}\n\n`;

      file.chapters.forEach((chapter, index) => {
        content += `第${chapter.chapterNumber}章 ${chapter.title}\n`;
        content += `${chapter.content}\n\n`;
      });

      // 创建下载链接
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${file.name}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('章纲导出成功');
    } catch (error) {
      console.error('导出章纲失败:', error);
      toast.error('导出章纲失败');
    }
  };

  return {
    files,
    selectedFileId,
    loading,
    loadFiles,
    selectFile,
    createFile,
    deleteFile,
    renameFile,
    updateChapter,
    deleteChapter,
    updateTextContent,
    getSelectedFile,
    exportChapterOutline
  };
};