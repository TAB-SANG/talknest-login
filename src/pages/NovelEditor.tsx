import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNovelState } from '@/hooks/useNovelState';
import { useNovelFileSystem } from '@/hooks/novel/useNovelFileSystem';
import { useNovelAiIntegration } from '@/hooks/novel/useNovelAiIntegration';
import { useChapterOperations } from '@/hooks/novel/useChapterOperations';
import { useDataOperations } from '@/hooks/novel/useDataOperations';
import { useDataBackup } from '@/hooks/novel/useDataBackup';
import NovelList from '@/components/novel/NovelList';
import NovelHeader from '@/components/novel/NovelHeader';
import { toast } from 'sonner';

const NovelEditor = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const {
    novels,
    setNovels,
    selectedNovel,
    setSelectedNovel,
    isSidebarOpen,
    setIsSidebarOpen,
  } = useNovelState();

  const {
    createNovelFile,
    loadNovelFile,
    saveNovelFile,
    exportNovelFile,
    importNovelFile,
    deleteNovelFile,
  } = useNovelFileSystem(setNovels, setSelectedNovel);

  const {
    generateChapter,
    generateSummary,
    generateOutline,
    polishChapter,
  } = useNovelAiIntegration(selectedNovel);

  const {
    addChapter,
    updateChapter,
    deleteChapter,
    moveChapter,
  } = useChapterOperations(selectedNovel, setSelectedNovel);

  const {
    loadData,
    saveData,
    resetData,
  } = useDataOperations(setNovels);

  const {
    backupData,
    restoreData,
  } = useDataBackup(setNovels);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 处理从云端文件管理器传递的数据
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFileData && state?.cloudFileName) {
      console.log('小说编辑器页面接收到云端文件数据:', {
        fileName: state.cloudFileName,
        fileId: state.cloudFileId,
        dataKeys: Object.keys(state.cloudFileData)
      });

      try {
        const cloudData = state.cloudFileData;
        
        // 检查是否是小说数据
        if (cloudData.novels && Array.isArray(cloudData.novels)) {
          // 批量导入小说
          cloudData.novels.forEach((novelData: any) => {
            if (novelData.title && novelData.chapters) {
              // 创建新小说并加载章节数据
              const newNovel = {
                id: Date.now().toString(),
                title: novelData.title,
                description: novelData.description || '',
                chapters: novelData.chapters || [],
                summary: novelData.summary || '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              
              // 添加到小说列表
              setNovels(prev => [...prev, newNovel]);
            }
          });
          
          toast.success(`已从云端加载小说文件: ${state.cloudFileName}`);
        } else if (cloudData.title) {
          // 单个小说数据
          const newNovel = {
            id: Date.now().toString(),
            title: cloudData.title,
            description: cloudData.description || '',
            chapters: cloudData.chapters || [],
            summary: cloudData.summary || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          setNovels(prev => [...prev, newNovel]);
          toast.success(`已从云端加载小说: ${state.cloudFileName}`);
        } else {
          console.log('未识别的小说文件格式，数据内容:', cloudData);
          toast.warning(`小说文件格式未识别: ${state.cloudFileName}`);
        }
      } catch (error) {
        console.error('加载云端小说文件失败:', error);
        toast.error('加载云端小说文件失败');
      }

      // 清除导航状态以避免重复处理
      window.history.replaceState({}, document.title);
    }
  }, [location.state, setNovels]);

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* 顶部导航栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/dashboard')}
            className="hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors button-3d"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold purple-gradient-text">小说编辑器</h1>
        </div>
      </div>

      {/* 小说列表和编辑器 */}
      <div className="flex flex-1">
        {/* 小说列表侧边栏 */}
        <NovelList
          novels={novels}
          selectedNovel={selectedNovel}
          setSelectedNovel={setSelectedNovel}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          createNovelFile={createNovelFile}
          deleteNovelFile={deleteNovelFile}
          loadNovelFile={loadNovelFile}
        />

        {/* 小说内容区域 */}
        <div className="flex-1 p-4">
          {selectedNovel ? (
            <NovelHeader
              novel={selectedNovel}
              updateChapter={updateChapter}
              deleteChapter={deleteChapter}
              moveChapter={moveChapter}
              generateChapter={generateChapter}
              generateSummary={generateSummary}
              generateOutline={generateOutline}
              polishChapter={polishChapter}
              saveNovelFile={saveNovelFile}
              exportNovelFile={exportNovelFile}
              addChapter={addChapter}
              isSaving={isSaving}
              setIsSaving={setIsSaving}
            />
          ) : (
            <div className="text-center text-muted-foreground">
              <p>请选择或创建一个小说</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NovelEditor;
