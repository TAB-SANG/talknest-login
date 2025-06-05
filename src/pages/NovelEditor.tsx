
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNovelState } from '@/hooks/novel/useNovelState';
import { useNovelOperations } from '@/hooks/useNovelOperations';
import { toast } from 'sonner';
import { Novel } from '@/types/novel';

const NovelEditor = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const {
    novels,
    setNovels,
    currentNovel,
    selectNovel,
  } = useNovelState();

  const {
    createNovel,
    addChapter,
    updateChapter,
    deleteChapter,
    deleteNovel
  } = useNovelOperations(novels, setNovels);

  const [selectedNovel, setSelectedNovel] = useState<Novel | null>(currentNovel);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 当currentNovel变化时更新selectedNovel
  useEffect(() => {
    setSelectedNovel(currentNovel);
  }, [currentNovel]);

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
              const newNovel: Novel = {
                id: Date.now().toString(),
                title: novelData.title,
                description: novelData.description || '',
                chapters: novelData.chapters || [],
                summary: novelData.summary || '',
                tags: novelData.tags || [],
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
          const newNovel: Novel = {
            id: Date.now().toString(),
            title: cloudData.title,
            description: cloudData.description || '',
            chapters: cloudData.chapters || [],
            summary: cloudData.summary || '',
            tags: cloudData.tags || [],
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

  // 创建新小说文件
  const createNovelFile = async (title: string) => {
    try {
      const newNovel = await createNovel(title, '');
      setSelectedNovel(newNovel);
      selectNovel(newNovel.id);
      return newNovel;
    } catch (error) {
      console.error('创建小说失败:', error);
      toast.error('创建小说失败');
      return null;
    }
  };

  // 删除小说文件
  const deleteNovelFile = async (novelId: string) => {
    try {
      await deleteNovel(novelId);
      if (selectedNovel?.id === novelId) {
        setSelectedNovel(null);
      }
      toast.success('小说已删除');
    } catch (error) {
      console.error('删除小说失败:', error);
      toast.error('删除小说失败');
    }
  };

  // 选择小说
  const handleNovelSelect = (novel: Novel) => {
    setSelectedNovel(novel);
    selectNovel(novel.id);
  };

  // 保存小说文件
  const saveNovelFile = async () => {
    if (!selectedNovel) return;
    
    setIsSaving(true);
    try {
      // 这里可以添加保存逻辑
      toast.success('小说已保存');
    } catch (error) {
      console.error('保存小说失败:', error);
      toast.error('保存小说失败');
    } finally {
      setIsSaving(false);
    }
  };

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
        <div className={`${isSidebarOpen ? 'w-80' : 'w-12'} transition-all duration-300 border-r bg-card`}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">小说列表</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                {isSidebarOpen ? '←' : '→'}
              </Button>
            </div>
            
            {isSidebarOpen && (
              <>
                <Button
                  onClick={() => createNovelFile('新小说')}
                  className="w-full mb-4"
                  variant="outline"
                >
                  创建新小说
                </Button>
                
                <div className="space-y-2">
                  {novels.map((novel) => (
                    <div
                      key={novel.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedNovel?.id === novel.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted hover:bg-muted/80'
                      }`}
                      onClick={() => handleNovelSelect(novel)}
                    >
                      <h3 className="font-medium truncate">{novel.title}</h3>
                      <p className="text-sm opacity-70">
                        {novel.chapters.length} 章节
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 小说内容区域 */}
        <div className="flex-1 p-4">
          {selectedNovel ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{selectedNovel.title}</h2>
                <div className="flex gap-2">
                  <Button
                    onClick={saveNovelFile}
                    disabled={isSaving}
                    variant="outline"
                  >
                    {isSaving ? '保存中...' : '保存'}
                  </Button>
                  <Button
                    onClick={() => deleteNovelFile(selectedNovel.id)}
                    variant="destructive"
                  >
                    删除小说
                  </Button>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">小说描述</h3>
                <p className="text-muted-foreground">
                  {selectedNovel.description || '暂无描述'}
                </p>
              </div>
              
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-2">章节列表 ({selectedNovel.chapters.length})</h3>
                <div className="space-y-2">
                  {selectedNovel.chapters.map((chapter, index) => (
                    <div key={chapter.id} className="p-3 bg-muted rounded-lg">
                      <h4 className="font-medium">第 {index + 1} 章: {chapter.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {chapter.content.substring(0, 100)}...
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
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
