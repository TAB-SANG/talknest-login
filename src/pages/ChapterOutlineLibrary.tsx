import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useChapterOutlineOperations } from '@/hooks/outline/useChapterOutlineOperations';
import ChapterOutlineSidebar from '@/components/outline/ChapterOutlineSidebar';
import ChapterOutlineViewer from '@/components/outline/ChapterOutlineViewer';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { toast } from 'sonner';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

const ChapterOutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  
  const {
    files,
    selectedFileId,
    loading,
    selectFile,
    createFile,
    deleteFile,
    renameFile,
    updateChapter,
    deleteChapter,
    getSelectedFile,
    exportChapterOutline,
    loadFiles
  } = useChapterOutlineOperations();

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const selectedFile = getSelectedFile();

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction === 'loadCloudChapterOutline') {
      handleCloudFileLoad(state.cloudFile);
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (cloudFile: any) => {
    try {
      console.log('加载云端章纲文件:', {
        name: cloudFile.name,
        type: cloudFile.type,
        contentKeys: Object.keys(cloudFile.content || {})
      });
      
      if (cloudFile.type !== 'chapter_outline') {
        toast.error('该文件不是章纲文件');
        return;
      }
      
      const content = cloudFile.content;
      
      // 检查本地是否已存在同名文件
      const existingFiles = ChapterOutlineService.getSortedFiles();
      const existingFile = existingFiles.find(f => f.name === cloudFile.name);
      
      if (existingFile) {
        toast.error(`本地已存在名为 "${cloudFile.name}" 的章纲文件`);
        return;
      }
      
      // 检查是否有章纲数据
      if (content.chapters && Array.isArray(content.chapters)) {
        // 创建新的章纲文件
        const fileName = cloudFile.name;
        const sourceOutlineId = content.sourceOutlineId;
        const sourceOutlineName = content.sourceOutlineName;
        
        const success = createFile(fileName, sourceOutlineId, sourceOutlineName);
        if (success) {
          // 获取创建的文件并更新其章节内容
          const files = ChapterOutlineService.getSortedFiles();
          const newFile = files.find(f => f.name === fileName);
          if (newFile) {
            // 更新文件的章节数据
            ChapterOutlineService.updateFile(newFile.id, {
              ...newFile,
              chapters: content.chapters,
              textContent: content.textContent || '',
              totalChapters: content.totalChapters || content.chapters.length,
              currentBatch: content.currentBatch || 0
            });
            
            // 重新加载文件列表并选中新文件
            loadFiles();
            selectFile(newFile.id);
            toast.success(`章纲文件 "${fileName}" 已成功从云端加载`);
          }
        } else {
          toast.error('创建章纲文件失败');
        }
      } else {
        toast.error('云端文件数据格式不支持');
      }
      
    } catch (error) {
      console.error('加载云端章纲文件失败:', error);
      toast.error('加载云端章纲文件失败');
    }
  };

  // 侧边栏组件
  const sidebarContent = (
    <ChapterOutlineSidebar
      files={files}
      selectedFileId={selectedFileId}
      onFileSelect={selectFile}
      onDelete={deleteFile}
      onRename={renameFile}
      onExport={exportChapterOutline}
      onCreate={createFile}
      onRefresh={loadFiles}
    />
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-xl mx-auto pt-4 px-4">
          <Button 
            variant="ghost" 
            className="flex items-center gap-1 mb-2" 
            onClick={handleBackToDashboard}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>返回仪表盘</span>
          </Button>
        </div>
        
        <div className="max-w-screen-xl mx-auto p-4">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">章纲文件库</h1>
            <div className="flex items-center gap-2">
              {!user ? (
                <Button onClick={handleLogin}>
                  登录以使用完整功能
                </Button>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
            {/* 左侧侧边栏：手机隐藏，桌面显示 */}
            <div className="lg:col-span-1 hidden lg:block">
              <div className="h-full border rounded-lg">
                {sidebarContent}
              </div>
            </div>

            {/* 右侧主内容区 */}
            <div className="lg:col-span-3">
              <div className="h-full border rounded-lg">
                <ChapterOutlineViewer
                  file={selectedFile}
                  onUpdateChapter={updateChapter}
                  onDeleteChapter={deleteChapter}
                  onExport={exportChapterOutline}
                />
              </div>
            </div>
          </div>

          {/* 移动端侧边栏 */}
          {isMobile && (
            <div className="fixed bottom-4 right-4">
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="lg" className="rounded-full shadow-lg">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  {sidebarContent}
                </SheetContent>
              </Sheet>
            </div>
          )}
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default ChapterOutlineLibrary;