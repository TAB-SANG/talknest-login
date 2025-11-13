import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BookmarkMinus, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Upload, Edit, Trash2, ChevronDown, ChevronUp, Key, Cloud, Maximize2 } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { useAuth } from '@/hooks/useAuth';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { OriginalFileImportDialog } from '@/components/v2/summary/OriginalFileImportDialog';
import { SummaryService, SummaryFile } from '@/services/SummaryService';
import { SummaryOriginalService, SummaryOriginalFile } from '@/services/SummaryOriginalService';
import { useSummaryGeneration } from '@/hooks/summary/useSummaryGeneration';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useLocation, useNavigate } from 'react-router-dom';
import { CloudFile } from '@/services/UnifiedCloudService';
import { SummaryConfigPanel } from '@/components/v2/novel/SummaryConfigPanel';

const SummaryLibrary = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showOriginalPanel, setShowOriginalPanel] = useState(true);
  const [showSummariesPanel, setShowSummariesPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [summaryFiles, setSummaryFiles] = useState<SummaryFile[]>([]);
  const [originalFiles, setOriginalFiles] = useState<SummaryOriginalFile[]>([]);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  
  // 编辑摘要文件
  const [editSummaryDialogOpen, setEditSummaryDialogOpen] = useState(false);
  const [editingSummary, setEditingSummary] = useState<SummaryFile | null>(null);
  const [editSummaryName, setEditSummaryName] = useState('');
  const [editSummaryContent, setEditSummaryContent] = useState('');

  // 编辑原文件
  const [editOriginalDialogOpen, setEditOriginalDialogOpen] = useState(false);
  const [editingOriginal, setEditingOriginal] = useState<SummaryOriginalFile | null>(null);
  const [editOriginalNovelName, setEditOriginalNovelName] = useState('');
  const [editOriginalChapterName, setEditOriginalChapterName] = useState('');
  const [editOriginalContent, setEditOriginalContent] = useState('');
  const [collapsedNovels, setCollapsedNovels] = useState<Record<string, boolean>>({});
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  const {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    closeGenerateDialog,
    generateChapterSummary,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  } = useSummaryGeneration();

  // 加载摘要文件
  const loadSummaryFiles = () => {
    const files = SummaryService.getAllFiles();
    setSummaryFiles(files);
  };

  // 加载原文件
  const loadOriginalFiles = () => {
    const files = SummaryOriginalService.getAllFiles();
    setOriginalFiles(files);
  };

  // 生成摘要处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // AI生成处理
  const handleGenerate = async (prompt: string, contexts?: { id: string; type: string; name: string; content?: string }[]) => {
    try {
      await generateChapterSummary(0, '临时章节', prompt);
    } catch (error: any) {
      console.error('生成失败:', error);
      toast.error(error.message || '生成失败');
    }
  };

  // 保存生成的摘要
  const handleSaveContent = async (content: string, title: string) => {
    try {
      let finalTitle = title;
      if (title === '摘要' || !title.trim()) {
        const titleMatch = content.match(/^#\s+(.+)$/m);
        if (titleMatch) {
          finalTitle = titleMatch[1];
        }
      }
      
      const savedFile = SummaryService.saveFile(finalTitle, content);
      if (savedFile) {
        loadSummaryFiles();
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
      const savedFile = SummaryOriginalService.saveFile(novelName, chapterName, content);
      if (savedFile) {
        loadOriginalFiles();
        toast.success('导入成功');
      }
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 删除摘要文件
  const handleDeleteSummary = (id: string) => {
    if (confirm('确定要删除这个摘要文件吗？')) {
      const success = SummaryService.deleteFile(id);
      if (success) {
        loadSummaryFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 删除原文件
  const handleDeleteOriginal = (id: string) => {
    if (confirm('确定要删除这个原文件吗？')) {
      const success = SummaryOriginalService.deleteFile(id);
      if (success) {
        loadOriginalFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 打开编辑摘要对话框
  const handleEditSummary = (file: SummaryFile) => {
    setEditingSummary(file);
    setEditSummaryName(file.name);
    setEditSummaryContent(file.content);
    setEditSummaryDialogOpen(true);
  };

  // 保存编辑的摘要
  const handleSaveEditedSummary = () => {
    if (!editingSummary) return;
    
    const updated = SummaryService.updateFile(editingSummary.id, editSummaryName, editSummaryContent);
    if (updated) {
      loadSummaryFiles();
      toast.success('更新成功');
      setEditSummaryDialogOpen(false);
    } else {
      toast.error('更新失败');
    }
  };

  // 打开编辑原文件对话框
  const handleEditOriginal = (file: SummaryOriginalFile) => {
    setEditingOriginal(file);
    setEditOriginalNovelName(file.novelName);
    setEditOriginalChapterName(file.chapterName);
    setEditOriginalContent(file.content);
    setEditOriginalDialogOpen(true);
  };

  // 保存编辑的原文件
  const handleSaveEditedOriginal = () => {
    if (!editingOriginal) return;
    
    const success = SummaryOriginalService.updateFile(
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
  }, {} as Record<string, SummaryOriginalFile[]>);

  // 新建摘要文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const savedFile = SummaryService.saveFile(newFileName, '');
      if (savedFile) {
        toast.success('新建摘要文件成功');
        loadSummaryFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建摘要文件失败');
      }
    } catch (error) {
      console.error('新建摘要文件失败:', error);
      toast.error('新建摘要文件失败');
    }
  };

  // 初始化加载
  useEffect(() => {
    loadSummaryFiles();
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
            SummaryOriginalService.saveFile(novelName, chapterName, fileContent);
            loadOriginalFiles();
            toast.success(`已创建原文件副本"${chapterName}"`);
          } else {
            const existingFiles = SummaryOriginalService.getAllFiles();
            const existingFile = existingFiles.find(f => f.chapterName === cloudFile.name);
            
            if (existingFile) {
              SummaryOriginalService.updateFile(existingFile.id, novelName, chapterName, fileContent);
              loadOriginalFiles();
              toast.success(`已覆盖原文件"${cloudFile.name}"`);
            } else {
              SummaryOriginalService.saveFile(novelName, chapterName, fileContent);
              loadOriginalFiles();
              toast.success(`原文件"${chapterName}"已从云端加载`);
            }
          }
        } else {
          // 加载摘要文件
          const content = (cloudFile.content as any).content || '';
          
          if (copyName) {
            SummaryService.saveFile(fileName, content);
            loadSummaryFiles();
            toast.success(`已创建摘要副本"${fileName}"`);
          } else {
            const existingFiles = SummaryService.getAllFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              SummaryService.updateFile(existingFile.id, fileName, content);
              loadSummaryFiles();
              toast.success(`已覆盖摘要"${cloudFile.name}"`);
            } else {
              SummaryService.saveFile(fileName, content);
              loadSummaryFiles();
              toast.success(`摘要"${fileName}"已从云端加载`);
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
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl text-white shadow-lg">
              <BookmarkMinus className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">摘要库</h1>
              <p className="text-body text-muted-foreground mt-1">管理摘要文件，AI生成摘要，存储摘要内容</p>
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
            onClick={() => setShowSummariesPanel(!showSummariesPanel)}
            className="gap-2"
          >
            {showSummariesPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showSummariesPanel ? '隐藏' : '显示'}摘要文件面板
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
            {isGenerating ? '生成中...' : 'AI生成摘要'}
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
              查看生成结果
            </Button>
          )}
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：原文件（摘要） */}
          {showOriginalPanel && (
            <div className={`${showSummariesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>原文件（摘要）</span>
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
                          <h3 className="font-medium mb-2">暂无原文件（摘要）</h3>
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
                                          fileType="summary"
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

          {/* 右栏：摘要文件库 */}
          {showSummariesPanel && (
            <div className={`${showOriginalPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      摘要文件库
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
                    {summaryFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无摘要文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用AI生成摘要
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {summaryFiles.map((file) => (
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
                                  onClick={() => handleEditSummary(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="summary"
                                    fileSubtype="generated"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteSummary(file.id)}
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
          libraryType="summary"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
          onGenerate={handleGenerate}
          onContinueConversation={async (message) => {
            await continueConversation(message);
          }}
          conversationHistory={conversationHistory}
          onSaveContent={handleSaveContent}
          isMinimized={isMinimized}
          onMinimize={minimizeDialog}
          onAbort={abortGeneration}
          showConfigPanel={true}
          configPanel={<SummaryConfigPanel />}
          recommendedContexts={[
            { type: 'summary', side: 'left', hint: '推荐使用原文件' }
          ]}
        />

        {/* 原文件导入对话框 */}
        <OriginalFileImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onImport={handleImportOriginal}
        />

        {/* API密钥设置对话框 */}
        <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>API密钥设置</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                摘要生成的API密钥目前仅支持在后台设置。如需修改API密钥，请联系系统管理员。
              </p>
            </div>
            <DialogFooter>
              <Button onClick={() => setApiKeyDialogOpen(false)}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑摘要对话框 */}
        <Dialog open={editSummaryDialogOpen} onOpenChange={setEditSummaryDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>编辑摘要</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>摘要名称</Label>
                <Input
                  value={editSummaryName}
                  onChange={e => setEditSummaryName(e.target.value)}
                  placeholder="输入摘要名称"
                />
              </div>
              <div>
                <Label>摘要内容</Label>
                <Textarea
                  value={editSummaryContent}
                  onChange={e => setEditSummaryContent(e.target.value)}
                  placeholder="输入摘要内容"
                  className="min-h-[300px] font-mono"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditSummaryDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={handleSaveEditedSummary}>
                保存
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑原文件对话框 */}
        <Dialog open={editOriginalDialogOpen} onOpenChange={setEditOriginalDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>编辑原文件</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>小说名称</Label>
                <Input
                  value={editOriginalNovelName}
                  onChange={e => setEditOriginalNovelName(e.target.value)}
                  placeholder="输入小说名称"
                />
              </div>
              <div>
                <Label>章节名称</Label>
                <Input
                  value={editOriginalChapterName}
                  onChange={e => setEditOriginalChapterName(e.target.value)}
                  placeholder="输入章节名称"
                />
              </div>
              <div>
                <Label>文件内容</Label>
                <Textarea
                  value={editOriginalContent}
                  onChange={e => setEditOriginalContent(e.target.value)}
                  placeholder="输入文件内容"
                  className="min-h-[300px] font-mono"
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
              <DialogTitle>新建摘要文件</DialogTitle>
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

export default SummaryLibrary;
