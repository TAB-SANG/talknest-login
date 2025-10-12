import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { ChapterOutline, ChapterOutlineFile } from '@/types/outline';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

export function useChapterOutlineGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<ChapterOutlineFile>({
    id: '',
    name: '',
    chapters: [],
    totalChapters: 0,
    currentBatch: 0,
    createdAt: '',
    updatedAt: ''
  });
  const [generatedChapters, setGeneratedChapters] = useState<ChapterOutline[]>([]);
  const { user } = useAuth();

  const openDialog = (sourceOutline: string, sourceOutlineName: string) => {
    const newFile: ChapterOutlineFile = {
      id: `temp_${Date.now()}`,
      name: `${sourceOutlineName}_章纲`,
      sourceOutlineName: sourceOutlineName,
      chapters: [],
      totalChapters: 0,
      currentBatch: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      textContent: sourceOutline
    };
    setCurrentFile(newFile);
    setGeneratedChapters([]);
    setIsDialogOpen(true);
  };

  const generateChapters = async (sourceOutline: string, continueBatch = false) => {
    setIsGenerating(true);
    try {
      // Simulate chapter generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newChapter: ChapterOutline = {
        id: `chapter_${Date.now()}`,
        title: `第${generatedChapters.length + 1}章`,
        content: '章节内容...',
        chapterNumber: generatedChapters.length + 1,
        createdAt: new Date().toISOString()
      };
      setGeneratedChapters([...generatedChapters, newChapter]);
      toast.success('章节生成成功');
    } catch (error) {
      console.error('生成章节失败:', error);
      toast.error('生成章节失败');
    } finally {
      setIsGenerating(false);
    }
  };

  const continueGeneration = async () => {
    if (!currentFile.textContent) return;
    await generateChapters(currentFile.textContent, true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setGeneratedChapters([]);
    setCurrentFile({
      id: '',
      name: '',
      chapters: [],
      totalChapters: 0,
      currentBatch: 0,
      createdAt: '',
      updatedAt: ''
    });
  };

  const saveChapterFile = async (fileName: string) => {
    try {
      // 保存文件
      const savedFile = ChapterOutlineService.saveFile(
        fileName,
        currentFile.sourceOutlineId,
        currentFile.sourceOutlineName
      );
      
      if (!savedFile) {
        toast.error('保存章纲文件失败');
        return false;
      }
      
      // 添加章节到文件
      if (generatedChapters.length > 0) {
        ChapterOutlineService.addChaptersToFile(savedFile.id, generatedChapters);
      }
      
      toast.success('章纲文件保存成功');
      closeDialog();
      return true;
    } catch (error) {
      console.error('保存章纲文件失败:', error);
      toast.error('保存章纲文件失败');
      return false;
    }
  };

  return {
    isGenerating,
    isDialogOpen,
    currentFile,
    generatedChapters,
    openDialog,
    generateChapters,
    continueGeneration,
    closeDialog,
    saveChapterFile
  };
}
