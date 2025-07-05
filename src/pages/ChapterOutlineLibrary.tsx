import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useChapterOutlineOperations } from '@/hooks/outline/useChapterOutlineOperations';
import ChapterOutlineSidebar from '@/components/outline/ChapterOutlineSidebar';
import ChapterOutlineViewer from '@/components/outline/ChapterOutlineViewer';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';

const ChapterOutlineLibrary = () => {
  const navigate = useNavigate();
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
    exportChapterOutline
  } = useChapterOutlineOperations();

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const selectedFile = getSelectedFile();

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