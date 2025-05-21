
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Save, FileText, AlertCircle } from 'lucide-react';
import { OutlineProvider, useOutline } from '@/contexts/OutlineContext';
import { useAuth } from '@/hooks/useAuth';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import OutlineFileEditor from '@/components/outline/OutlineFileEditor';
import OutlineCollectionViewer from '@/components/outline/OutlineCollectionViewer';
import { toast } from 'sonner';

const OutlineLibraryContent = () => {
  const { user } = useAuth();
  const { 
    selectedFile, 
    selectedCollection,
    createOutlineFile 
  } = useOutline();
  
  const [newFileDialogOpen, setNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');

  // 处理创建新大纲文件
  const handleCreateNewFile = async () => {
    if (!newFileName.trim()) {
      toast.error('请输入大纲名称');
      return;
    }

    try {
      await createOutlineFile(newFileName, newFileContent);
      setNewFileDialogOpen(false);
      setNewFileName('');
      setNewFileContent('');
    } catch (error) {
      console.error('创建大纲文件失败:', error);
    }
  };

  return (
    <div className="flex h-screen">
      {/* 左侧边栏 */}
      <OutlineSidebar />
      
      {/* 主内容区 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b p-4 bg-background flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">大纲库</h1>
            <p className="text-sm text-muted-foreground">管理和生成您的小说大纲</p>
          </div>
          
          <Button onClick={() => setNewFileDialogOpen(true)}>
            <PlusCircle className="h-4 w-4 mr-2" />
            新建大纲
          </Button>
        </header>
        
        <main className="flex-1 overflow-auto p-4">
          {!user ? (
            <div className="flex flex-col items-center justify-center h-full">
              <AlertCircle className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold mb-2">请先登录</h2>
              <p className="text-center text-muted-foreground">
                登录后才能使用大纲库功能
              </p>
            </div>
          ) : selectedFile ? (
            <OutlineFileEditor file={selectedFile} />
          ) : selectedCollection ? (
            <OutlineCollectionViewer collection={selectedCollection} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <FileText className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-bold mb-2">选择或创建大纲</h2>
              <p className="text-center text-muted-foreground">
                从左侧边栏选择一个大纲或创建新的大纲
              </p>
            </div>
          )}
        </main>
      </div>
      
      {/* 创建新大纲对话框 */}
      <Dialog open={newFileDialogOpen} onOpenChange={setNewFileDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新大纲</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">大纲名称</Label>
              <Input
                id="name"
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                placeholder="输入大纲名称"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">大纲内容</Label>
              <Textarea
                id="content"
                value={newFileContent}
                onChange={e => setNewFileContent(e.target.value)}
                placeholder="输入大纲内容或稍后编辑"
                className="min-h-[200px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFileDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreateNewFile}>
              <Save className="h-4 w-4 mr-2" />
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// 包裹在Provider中的页面组件
const OutlineLibrary = () => (
  <OutlineProvider>
    <OutlineLibraryContent />
  </OutlineProvider>
);

export default OutlineLibrary;
