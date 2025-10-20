
import { toast } from 'sonner';
import { Novel, NovelChapter } from '@/types/novel';

export function useChapterOperations(
  novels: Novel[], 
  setNovels: React.Dispatch<React.SetStateAction<Novel[]>>,
  saveNovelsToStorage?: (novels: Novel[]) => boolean
) {
  const addChapter = async (novelId: string, title: string, content: string): Promise<NovelChapter> => {
    try {
      const novel = novels.find(n => n.id === novelId);
      if (!novel) {
        throw new Error('小说不存在');
      }

      // 使用crypto.randomUUID()生成标准UUID
      const newChapter: NovelChapter = {
        id: crypto.randomUUID(), // 生成标准UUID格式
        title,
        content,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedNovels = novels.map(n => 
        n.id === novelId 
          ? { ...n, chapters: [...n.chapters, newChapter], updatedAt: new Date() }
          : n
      );

      setNovels(updatedNovels);
      
      // 使用统一的保存方法
      if (saveNovelsToStorage) {
        saveNovelsToStorage(updatedNovels);
      } else {
        localStorage.setItem('novels', JSON.stringify(updatedNovels));
      }
      
      console.info('章节添加成功:', { novelId, chapterId: newChapter.id, title });
      return newChapter;
    } catch (error) {
      console.error('添加章节失败:', error);
      throw error;
    }
  };

  const updateChapter = async (novelId: string, chapterId: string, title: string, content: string): Promise<void> => {
    try {
      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              chapters: novel.chapters.map(chapter =>
                chapter.id === chapterId
                  ? { ...chapter, title, content, updatedAt: new Date() }
                  : chapter
              ),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 使用统一的保存方法
      if (saveNovelsToStorage) {
        saveNovelsToStorage(updatedNovels);
      } else {
        localStorage.setItem('novels', JSON.stringify(updatedNovels));
      }
      
      console.info('章节更新成功:', { novelId, chapterId, title });
    } catch (error) {
      console.error('更新章节失败:', error);
      throw error;
    }
  };

  const deleteChapter = async (novelId: string, chapterId: string): Promise<void> => {
    try {
      const updatedNovels = novels.map(novel => 
        novel.id === novelId 
          ? {
              ...novel,
              chapters: novel.chapters.filter(chapter => chapter.id !== chapterId),
              updatedAt: new Date()
            }
          : novel
      );

      setNovels(updatedNovels);
      
      // 使用统一的保存方法
      if (saveNovelsToStorage) {
        saveNovelsToStorage(updatedNovels);
      } else {
        localStorage.setItem('novels', JSON.stringify(updatedNovels));
      }
      
      console.info('章节删除成功:', { novelId, chapterId });
    } catch (error) {
      console.error('删除章节失败:', error);
      throw error;
    }
  };

  return { addChapter, updateChapter, deleteChapter };
}
