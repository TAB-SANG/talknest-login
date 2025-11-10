import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Copy, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Upload, Edit, Trash2, ChevronDown, ChevronUp, Key, Cloud, Maximize2, Minimize2 } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { useAuth } from '@/hooks/useAuth';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { OriginalFileImportDialog } from '@/components/v2/summary/OriginalFileImportDialog';
import { ImitationService, ImitationFile } from '@/services/ImitationService';
import { ImitationOriginalService, ImitationOriginalFile } from '@/services/ImitationOriginalService';
import { useImitationGeneration } from '@/hooks/imitation/useImitationGeneration';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useLocation, useNavigate } from 'react-router-dom';
import { CloudFile } from '@/services/UnifiedCloudService';
import { ImitationConfigPanel } from '@/components/v2/novel/ImitationConfigPanel';

const ImitationLibrary = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showOriginalPanel, setShowOriginalPanel] = useState(true);
  const [showImitationsPanel, setShowImitationsPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [imitationFiles, setImitationFiles] = useState<ImitationFile[]>([]);
  const [originalFiles, setOriginalFiles] = useState<ImitationOriginalFile[]>([]);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  
  // 编辑仿写文件
  const [editImitationDialogOpen, setEditImitationDialogOpen] = useState(false);
  const [editingImitation, setEditingImitation] = useState<ImitationFile | null>(null);
  const [editImitationContent, setEditImitationContent] = useState('');

  // 编辑原文件
  const [editOriginalDialogOpen, setEditOriginalDialogOpen] = useState(false);
  const [editingOriginal, setEditingOriginal] = useState<ImitationOriginalFile | null>(null);
  const [editOriginalNovelName, setEditOriginalNovelName] = useState('');
  const [editOriginalChapterName, setEditOriginalChapterName] = useState('');
  const [editOriginalContent, setEditOriginalContent] = useState('');
  const [collapsedNovels, setCollapsedNovels] = useState<Record<string, boolean>>({});
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [wordsPerChapter, setWordsPerChapter] = useState(2000);
  const [totalChapters, setTotalChapters] = useState(10);
  const [isImitationMaximized, setIsImitationMaximized] = useState(false);
  const [isOriginalMaximized, setIsOriginalMaximized] = useState(false);

  const { 
    isGenerating, 
    isGenerateDialogOpen,
    conversationHistory,
    currentBatch,
    totalBatches,
    isMinimized,
    openGenerateDialog,
    closeGenerateDialog,
    generateImitation,
    continueConversation,
    checkApiKey,
    minimizeDialog,
    restoreDialog,
  } = useImitationGeneration();

  // 加载仿写文件
  const loadImitationFiles = () => {
    const files = ImitationService.getAllFiles();
    setImitationFiles(files);
  };

  // 加载原文件
  const loadOriginalFiles = () => {
    const files = ImitationOriginalService.getAllFiles();
    setOriginalFiles(files);
  };

  // 生成仿写处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // AI生成处理
  const handleGenerate = async (prompt: string, contexts?: { id: string; type: string; name: string; content?: string }[]) => {
    try {
      await generateImitation(prompt, contexts, wordsPerChapter, totalChapters);
    } catch (error: any) {
      console.error('生成失败:', error);
      toast.error(error.message || '生成失败');
    }
  };

  // 保存生成的仿写
  const handleSaveContent = async (content: string, title: string) => {
    try {
      let finalTitle = title;
      if (title === '仿写' || !title.trim()) {
        const titleMatch = content.match(/^#\s+(.+)$/m);
        if (titleMatch) {
          finalTitle = titleMatch[1];
        }
      }
      
      const savedFile = ImitationService.saveFile(finalTitle, content);
      if (savedFile) {
        loadImitationFiles();
        toast.success('保存成功');
        return true;
      }
      return false;
    } catch (error) {
      toast.error('保存失败');
      return false;
    }
  };

  // 处理导入原文件
  const handleImportOriginal = (novelName: string, chapterName: string, content: string) => {
    try {
      const savedFile = ImitationOriginalService.saveFile(novelName, chapterName, content);
      if (savedFile) {
        loadOriginalFiles();
        toast.success('导入成功');
      }
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 删除仿写文件
  const handleDeleteImitation = (id: string) => {
    if (confirm('确定要删除这个仿写文件吗？')) {
      const success = ImitationService.deleteFile(id);
      if (success) {
        loadImitationFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 删除原文件
  const handleDeleteOriginal = (id: string) => {
    if (confirm('确定要删除这个原文件吗？')) {
      const success = ImitationOriginalService.deleteFile(id);
      if (success) {
        loadOriginalFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 打开编辑仿写对话框
  const handleEditImitation = (file: ImitationFile) => {
    setEditingImitation(file);
    setEditImitationContent(file.content);
    setEditImitationDialogOpen(true);
  };

  // 保存编辑的仿写
  const handleSaveEditedImitation = () => {
    if (!editingImitation) return;
    
    const success = ImitationService.updateFile(editingImitation.id, editImitationContent);
    if (success) {
      loadImitationFiles();
      toast.success('更新成功');
      setEditImitationDialogOpen(false);
    } else {
      toast.error('更新失败');
    }
  };

  // 打开编辑原文件对话框
  const handleEditOriginal = (file: ImitationOriginalFile) => {
    setEditingOriginal(file);
    setEditOriginalNovelName(file.novelName);
    setEditOriginalChapterName(file.chapterName);
    setEditOriginalContent(file.content);
    setEditOriginalDialogOpen(true);
  };

  // 保存编辑的原文件
  const handleSaveEditedOriginal = () => {
    if (!editingOriginal) return;
    
    const success = ImitationOriginalService.updateFile(
      editingOriginal.id,
      editOriginalNovelName,
      editOriginalChapterName,
      editOriginalContent
    );
    if (success) {
      loadOriginalFiles();
      toast.success('更新成功');
      setEditOriginalDialogOpen(false);
    } else {
      toast.error('更新失败');
    }
  };

  // 切换小说折叠状态
  const toggleNovelCollapse = (novelName: string) => {
    setCollapsedNovels(prev => ({
      ...prev,
      [novelName]: !prev[novelName]
    }));
  };

  // 按小说分组原文件
  const groupedOriginalFiles = originalFiles.reduce((acc, file) => {
    if (!acc[file.novelName]) {
      acc[file.novelName] = [];
    }
    acc[file.novelName].push(file);
    return acc;
  }, {} as Record<string, ImitationOriginalFile[]>);

  // 新建仿写文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const savedFile = ImitationService.saveFile(newFileName, '');
      if (savedFile) {
        toast.success('新建仿写文件成功');
        loadImitationFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建仿写文件失败');
      }
    } catch (error) {
      console.error('新建仿写文件失败:', error);
      toast.error('新建仿写文件失败');
    }
  };

  // 初始化加载
  useEffect(() => {
    loadImitationFiles();
    loadOriginalFiles();
  }, []);

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as { cloudFile?: CloudFile; loadAction?: string; copyName?: string } | null;
    
    if (state?.cloudFile && state.loadAction === 'loadCloudFile') {
      const cloudFile = state.cloudFile;
      const copyName = state.copyName;
      const fileSubtype = cloudFile.subtype;
      
      try {
        const fileName = copyName || cloudFile.name;
        
        if (fileSubtype === 'original') {
          // 加载原文件
          const content = cloudFile.content as any;
          const novelName = content.novelName || '未命名小说';
          const chapterName = content.chapterName || fileName;
          const fileContent = content.content || '';
          
          if (copyName) {
            ImitationOriginalService.saveFile(novelName, chapterName, fileContent);
            loadOriginalFiles();
            toast.success(`已创建原文件副本"${chapterName}"`);
          } else {
            const existingFiles = ImitationOriginalService.getAllFiles();
            const existingFile = existingFiles.find(f => f.chapterName === cloudFile.name);
            
            if (existingFile) {
              ImitationOriginalService.updateFile(existingFile.id, novelName, chapterName, fileContent);
              loadOriginalFiles();
              toast.success(`已覆盖原文件"${cloudFile.name}"`);
            } else {
              ImitationOriginalService.saveFile(novelName, chapterName, fileContent);
              loadOriginalFiles();
              toast.success(`原文件"${chapterName}"已从云端加载`);
            }
          }
        } else {
          // 加载仿写文件
          const content = (cloudFile.content as any).content || '';
          
          if (copyName) {
            ImitationService.saveFile(fileName, content);
            loadImitationFiles();
            toast.success(`已创建仿写副本"${fileName}"`);
          } else {
            const existingFiles = ImitationService.getAllFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              ImitationService.updateFile(existingFile.id, content);
              loadImitationFiles();
              toast.success(`已覆盖仿写"${cloudFile.name}"`);
            } else {
              ImitationService.saveFile(fileName, content);
              loadImitationFiles();
              toast.success(`仿写"${fileName}"已从云端加载`);
            }
          }
        }
        
        navigate(location.pathname, { replace: true, state: {} });
      } catch (error) {
        console.error('加载云端文件失败:', error);
        toast.error('从云端加载文件时出错');
      }
    }
  }, [location.state, navigate]);

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl text-white shadow-lg">
              <Copy className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">仿写库</h1>
              <p className="text-body text-muted-foreground mt-1">管理仿写文件，AI生成仿写，存储仿写内容</p>
            </div>
          </div>
          {user && (
            <div className="text-caption text-muted-foreground font-medium">
              {user.email}
            </div>
          )}
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowOriginalPanel(!showOriginalPanel)}
            className="gap-2"
          >
            {showOriginalPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showOriginalPanel ? '隐藏' : '显示'}原文件面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImitationsPanel(!showImitationsPanel)}
            className="gap-2"
          >
            {showImitationsPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showImitationsPanel ? '隐藏' : '显示'}仿写文件面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setApiKeyDialogOpen(true)}
            className="gap-2"
          >
            <Key className="w-4 h-4" />
            设置 API Key
          </Button>
          <Button 
            size="sm" 
            onClick={handleGenerateOutline}
            disabled={isGenerating}
            className="gap-2 ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成仿写'}
          </Button>
          
          {/* 恢复按钮（仅在最小化且对话框打开时显示） */}
          {isGenerateDialogOpen && isMinimized && (
            <Button 
              size="sm" 
              onClick={restoreDialog}
              variant="outline"
              className="gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              {isGenerating 
                ? `查看进度 (${currentBatch}/${totalBatches})` 
                : '查看生成结果'}
            </Button>
          )}
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：原文件（小说） */}
          {showOriginalPanel && (
            <div className={`${showImitationsPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>原文件（小说）</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setImportDialogOpen(true)}
                      className="gap-1"
                    >
                      <Upload className="w-4 h-4" />
                      导入文件
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {originalFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无原文件（小说）</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            导入本地文件或小说章节作为原文件
                          </p>
                          <Button 
                            onClick={() => setImportDialogOpen(true)}
                            variant="outline"
                            className="gap-2"
                          >
                            <Upload className="w-4 h-4" />
                            导入文件
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {Object.entries(groupedOriginalFiles).map(([novelName, files]) => (
                          <Collapsible 
                            key={novelName} 
                            open={!collapsedNovels[novelName]}
                            onOpenChange={() => toggleNovelCollapse(novelName)}
                          >
                            <CollapsibleTrigger className="w-full">
                              <div className="flex items-center justify-between font-semibold text-sm px-2 py-1 bg-muted rounded hover:bg-muted/80 transition-colors">
                                <span>{novelName}</span>
                                {collapsedNovels[novelName] ? (
                                  <ChevronDown className="w-4 h-4" />
                                ) : (
                                  <ChevronUp className="w-4 h-4" />
                                )}
                              </div>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-2 mt-2">
                              {files.map((file) => (
                                <div
                                  key={file.id}
                                  className="p-3 border rounded-lg hover:bg-muted/50 transition-colors group ml-4"
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="font-medium text-sm mb-1">
                                        {file.chapterName}
                                      </div>
                                      <p className="text-xs text-muted-foreground mb-2">
                                        {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                                      </p>
                                      <p className="text-xs text-muted-foreground line-clamp-2">
                                        {file.content.substring(0, 100)}...
                                      </p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEditOriginal(file)}
                                        className="h-8 w-8 p-0"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </Button>
                                      {user && (
                                        <CloudUploadButton
                                          data={file}
                                          fileName={`${file.novelName}-${file.chapterName}`}
                                          fileType="imitation"
                                          fileSubtype="original"
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 p-0"
                                        />
                                      )}
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDeleteOriginal(file.id)}
                                        className="h-8 w-8 p-0"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </CollapsibleContent>
                          </Collapsible>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 右栏：仿写文件库 */}
          {showImitationsPanel && (
            <div className={`${showOriginalPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      仿写文件库
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setIsNewFileDialogOpen(true)}
                      className="gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      新建
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {imitationFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无仿写文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用AI生成仿写
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {imitationFiles.map((file) => (
                          <div
                            key={file.id}
                            className="p-3 border rounded-lg hover:bg-muted/50 transition-colors group"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="font-medium text-sm mb-1">
                                  {file.name}
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">
                                  {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                                </p>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {file.content.substring(0, 100)}...
                                </p>
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditImitation(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="imitation"
                                    fileSubtype="generated"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteImitation(file.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* AI生成对话框 */}
        <FullScreenGenerationDialog
          isOpen={isGenerateDialogOpen}
          onClose={closeGenerateDialog}
          isGenerating={isGenerating}
          currentBatch={currentBatch}
          totalBatches={totalBatches}
          libraryType="imitation"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
          onGenerate={handleGenerate}
          onContinueConversation={async (message) => {
            await continueConversation(message);
          }}
          conversationHistory={conversationHistory}
          onSaveContent={handleSaveContent}
          isMinimized={isMinimized}
          onMinimize={minimizeDialog}
          showConfigPanel={true}
          configPanel={
            <ImitationConfigPanel
              wordsPerChapter={wordsPerChapter}
              totalChapters={totalChapters}
              onWordsPerChapterChange={setWordsPerChapter}
              onTotalChaptersChange={setTotalChapters}
            />
          }
          recommendedContexts={[
            { type: 'imitation', side: 'left', hint: '推荐使用原文件' }
          ]}
        />

        {/* 导入原文件对话框 */}
        <OriginalFileImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onImport={handleImportOriginal}
        />

        {/* API Key设置对话框 */}
        <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>设置 API Key</DialogTitle>
            </DialogHeader>
            <div className="py-6">
              <p className="text-sm text-muted-foreground">
                API Key 已在后端设置，无需手动配置。
              </p>
            </div>
            <DialogFooter>
              <Button onClick={() => setApiKeyDialogOpen(false)}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑仿写文件对话框 */}
        <Dialog open={editImitationDialogOpen} onOpenChange={(open) => {
          setEditImitationDialogOpen(open);
          if (!open) setIsImitationMaximized(false);
        }}>
          <DialogContent className={isImitationMaximized ? "max-w-[95vw] h-[95vh]" : "sm:max-w-[700px] max-h-[90vh]"}>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>编辑仿写文件</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsImitationMaximized(!isImitationMaximized)}
                  className="h-6 w-6"
                >
                  {isImitationMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </DialogTitle>
            </DialogHeader>
            <div className={isImitationMaximized ? "space-y-4 py-4 flex-1 flex flex-col min-h-0" : "space-y-4 py-4"}>
              <div className="space-y-2">
                <Label>文件名</Label>
                <Input value={editingImitation?.name || ''} disabled />
              </div>
              <div className="space-y-2 flex-1 flex flex-col min-h-0">
                <Label>内容</Label>
                <Textarea
                  value={editImitationContent}
                  onChange={(e) => setEditImitationContent(e.target.value)}
                  className={isImitationMaximized ? "flex-1 font-mono text-sm resize-none" : "min-h-[300px] font-mono text-sm"}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditImitationDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveEditedImitation}>
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑原文件对话框 */}
        <Dialog open={editOriginalDialogOpen} onOpenChange={(open) => {
          setEditOriginalDialogOpen(open);
          if (!open) setIsOriginalMaximized(false);
        }}>
          <DialogContent className={isOriginalMaximized ? "max-w-[95vw] h-[95vh]" : "sm:max-w-[700px] max-h-[90vh]"}>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>编辑原文件</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOriginalMaximized(!isOriginalMaximized)}
                  className="h-6 w-6"
                >
                  {isOriginalMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
              </DialogTitle>
            </DialogHeader>
            <div className={isOriginalMaximized ? "space-y-4 py-4 flex-1 flex flex-col min-h-0" : "space-y-4 py-4"}>
              <div className="space-y-2">
                <Label>小说名称</Label>
                <Input
                  value={editOriginalNovelName}
                  onChange={(e) => setEditOriginalNovelName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>章节名称</Label>
                <Input
                  value={editOriginalChapterName}
                  onChange={(e) => setEditOriginalChapterName(e.target.value)}
                />
              </div>
              <div className="space-y-2 flex-1 flex flex-col min-h-0">
                <Label>内容</Label>
                <Textarea
                  value={editOriginalContent}
                  onChange={(e) => setEditOriginalContent(e.target.value)}
                  className={isOriginalMaximized ? "flex-1 font-mono text-sm resize-none" : "min-h-[300px] font-mono text-sm"}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOriginalDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveEditedOriginal}>
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 新建文件对话框 */}
        <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>新建仿写文件</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="newFileName">文件名</Label>
                <Input
                  id="newFileName"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="请输入文件名"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCreateNewFile();
                    }
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewFileDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleCreateNewFile}>
                创建
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </V2Layout>
  );
};

export default ImitationLibrary;
