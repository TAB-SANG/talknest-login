
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';

export function useChapterOperations(novels: Novel[], setNovels: React.Dispatch<React.SetStateAction<Novel[]>>) {
  const addChapter = async (novelId: string, volumeId: string, title: string, content: string): Promise<NovelChapter> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      let volumeIndex = novel.volumes.findIndex(v => v.id === volumeId);
      
      // 如果卷不存在，创建一个默认卷
      if (volumeIndex === -1) {
        const defaultVolume = {
          id: volumeId,
          title: '第一卷',
          chapters: [],
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        const updatedNovels = [...novels];
        updatedNovels[novelIndex] = {
          ...novel,
          volumes: [...(novel.volumes || []), defaultVolume],
          updatedAt: new Date()
        };
        setNovels(updatedNovels);
        localStorage.setItem('novels', JSON.stringify(updatedNovels));
        
        volumeIndex = (novel.volumes || []).length;
        // 更新novel引用以包含新卷
        novel.volumes = [...(novel.volumes || []), defaultVolume];
      }

      const volume = novel.volumes[volumeIndex];
      const chapterNumber = volume.chapters.length + 1;
      const newChapter: NovelChapter = {
        id: crypto.randomUUID(),
        title: title || `第${chapterNumber}章`,
        content,
        volumeId,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((vol, index) =>
          index === volumeIndex
            ? { ...vol, chapters: [...vol.chapters, newChapter], updatedAt: new Date() }
            : vol
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));

      return newChapter;
    } catch (error) {
      console.error('新建章节失败:', error);
      throw error;
    }
  };

  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      let targetVolumeIndex = -1;
      let targetChapterIndex = -1;

      for (let i = 0; i < novel.volumes.length; i++) {
        const chapterIndex = novel.volumes[i].chapters.findIndex(c => c.id === chapterId);
        if (chapterIndex !== -1) {
          targetVolumeIndex = i;
          targetChapterIndex = chapterIndex;
          break;
        }
      }

      if (targetVolumeIndex === -1 || targetChapterIndex === -1) {
        throw new Error('章节不存在');
      }

      const updatedNovels = [...novels];
      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((volume, vIndex) =>
          vIndex === targetVolumeIndex
            ? {
                ...volume,
                chapters: volume.chapters.map((chapter, cIndex) =>
                  cIndex === targetChapterIndex
                    ? { ...chapter, title, content, updatedAt: new Date() }
                    : chapter
                ),
                updatedAt: new Date()
              }
            : volume
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('更新章节失败:', error);
      throw error;
    }
  };

  const deleteChapter = async (novelId: string, chapterId: string): Promise<void> => {
    try {
      const novelIndex = novels.findIndex(n => n.id === novelId);
      if (novelIndex === -1) {
        throw new Error('小说不存在');
      }

      const novel = novels[novelIndex];
      let targetVolumeIndex = -1;

      for (let i = 0; i < novel.volumes.length; i++) {
        const chapterIndex = novel.volumes[i].chapters.findIndex(c => c.id === chapterId);
        if (chapterIndex !== -1) {
          targetVolumeIndex = i;
          break;
        }
      }

      if (targetVolumeIndex === -1) {
        throw new Error('章节不存在');
      }

      const updatedNovels = [...novels];
      const targetVolume = novel.volumes[targetVolumeIndex];
      const updatedChapters = targetVolume.chapters.filter(c => c.id !== chapterId);
      
      // 重新排序章节标题
      const reorderedChapters = updatedChapters.map((chapter, index) => ({
        ...chapter,
        title: chapter.title.includes('第') && chapter.title.includes('章') 
          ? `第${index + 1}章`
          : chapter.title
      }));

      updatedNovels[novelIndex] = {
        ...novel,
        volumes: novel.volumes.map((volume, vIndex) =>
          vIndex === targetVolumeIndex
            ? { ...volume, chapters: reorderedChapters, updatedAt: new Date() }
            : volume
        ),
        updatedAt: new Date()
      };

      setNovels(updatedNovels);
      localStorage.setItem('novels', JSON.stringify(updatedNovels));
    } catch (error) {
      console.error('删除章节失败:', error);
      throw error;
    }
  };

  return { addChapter, updateChapter, deleteChapter };
}
