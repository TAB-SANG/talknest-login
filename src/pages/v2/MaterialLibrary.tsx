import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, Package, ChevronLeft, ChevronRight, Upload, Key, Edit, Trash2, Cloud, Maximize2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { MaterialImportDialog } from '@/components/v2/novel/MaterialImportDialog';
import { MaterialService, OriginalMaterialFile, MaterialFile } from '@/services/MaterialService';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { useMaterialGeneration } from '@/hooks/material/useMaterialGeneration';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useLocation, useNavigate } from 'react-router-dom';
import { CloudFile } from '@/services/UnifiedCloudService';
import { MaterialConfigPanel } from '@/components/v2/novel/MaterialConfigPanel';
const MaterialLibrary = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [showOriginalPanel, setShowOriginalPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [originalFiles, setOriginalFiles] = useState<OriginalMaterialFile[]>([]);
  const [materialFiles, setMaterialFiles] = useState<MaterialFile[]>([]);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [editOriginalDialogOpen, setEditOriginalDialogOpen] = useState(false);
  const [editingOriginalFile, setEditingOriginalFile] = useState<OriginalMaterialFile | null>(null);
  const [editOriginalName, setEditOriginalName] = useState('');
  const [editOriginalContent, setEditOriginalContent] = useState('');
  const [editOriginalChapter, setEditOriginalChapter] = useState('');
  const [editMaterialDialogOpen, setEditMaterialDialogOpen] = useState(false);
  const [editingMaterialFile, setEditingMaterialFile] = useState<MaterialFile | null>(null);
  const [editMaterialName, setEditMaterialName] = useState('');
  const [editMaterialContent, setEditMaterialContent] = useState('');
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [wordCount, setWordCount] = useState(4000);

  const {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    generateMaterial,
    closeGenerateDialog,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  } = useMaterialGeneration();

  // 加载原文件
  const loadOriginalFiles = () => {
    const files = MaterialService.getAllOriginalFiles();
    setOriginalFiles(files);
  };

  // 加载素材文件
  const loadMaterialFiles = () => {
    const files = MaterialService.getAllFiles();
    setMaterialFiles(files);
  };


  // 生成素材处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // AI生成处理
  const handleGenerate = async (prompt: string, contexts: any[]) => {
    await generateMaterial(prompt, contexts);
  };

  // 保存生成的素材
  const handleSaveContent = async (content: string, title: string) => {
    try {
      const savedFile = MaterialService.saveFile(title, content);
      if (savedFile) {
        loadMaterialFiles();
        toast.success('保存成功');
        return true;
      }
      return false;
    } catch (error) {
      toast.error('保存失败');
      return false;
    }
  };

  // 处理导入
  const handleImport = (files: {
    name: string;
    content: string;
    chapterName: string;
  }[]) => {
    try {
      files.forEach(file => {
        MaterialService.saveOriginalFile(file.name, file.content, file.chapterName);
      });
      loadOriginalFiles();
      toast.success('导入成功');
    } catch (error) {
      toast.error('导入失败');
    }
  };

  // 打开编辑原文件对话框
  const handleEditOriginalFile = (file: OriginalMaterialFile) => {
    setEditingOriginalFile(file);
    setEditOriginalName(file.name);
    setEditOriginalContent(file.content);
    setEditOriginalChapter(file.chapterName);
    setEditOriginalDialogOpen(true);
  };

  // 保存编辑的原文件
  const handleSaveEditedOriginalFile = () => {
    if (!editingOriginalFile) return;
    
    const success = MaterialService.updateOriginalFile(
      editingOriginalFile.id,
      editOriginalName,
      editOriginalContent,
      editOriginalChapter
    );

    if (success) {
      loadOriginalFiles();
      toast.success('原文件更新成功');
      setEditOriginalDialogOpen(false);
      setEditingOriginalFile(null);
    } else {
      toast.error('更新失败');
    }
  };

  // 删除原文件
  const handleDeleteOriginalFile = (id: string) => {
    if (confirm('确定要删除这个原文件吗？')) {
      const success = MaterialService.deleteOriginalFile(id);
      if (success) {
        loadOriginalFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 打开编辑素材文件对话框
  const handleEditMaterialFile = (file: MaterialFile) => {
    setEditingMaterialFile(file);
    setEditMaterialName(file.name);
    setEditMaterialContent(file.content);
    setEditMaterialDialogOpen(true);
  };

  // 保存编辑的素材文件
  const handleSaveEditedMaterialFile = () => {
    if (!editingMaterialFile) return;
    
    const success = MaterialService.updateFile(
      editingMaterialFile.id,
      editMaterialName,
      editMaterialContent
    );

    if (success) {
      loadMaterialFiles();
      toast.success('素材文件更新成功');
      setEditMaterialDialogOpen(false);
      setEditingMaterialFile(null);
    } else {
      toast.error('更新失败');
    }
  };

  // 删除素材文件
  const handleDeleteMaterialFile = (id: string) => {
    if (confirm('确定要删除这个素材文件吗？')) {
      const success = MaterialService.deleteFile(id);
      if (success) {
        loadMaterialFiles();
        toast.success('删除成功');
      } else {
        toast.error('删除失败');
      }
    }
  };

  // 新建素材文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const savedFile = MaterialService.saveFile(newFileName, '');
      if (savedFile) {
        toast.success('新建素材文件成功');
        loadMaterialFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建素材文件失败');
      }
    } catch (error) {
      console.error('新建素材文件失败:', error);
      toast.error('新建素材文件失败');
    }
  };

  // 初始化加载
  useEffect(() => {
    loadOriginalFiles();
    loadMaterialFiles();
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
          const fileContent = content.content || '';
          const chapterName = content.chapterName || fileName;
          
          if (copyName) {
            MaterialService.saveOriginalFile(fileName, fileContent, chapterName);
            loadOriginalFiles();
            toast.success(`已创建原文件副本"${fileName}"`);
          } else {
            const existingFiles = MaterialService.getAllOriginalFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              MaterialService.updateOriginalFile(existingFile.id, fileName, fileContent, chapterName);
              loadOriginalFiles();
              toast.success(`已覆盖原文件"${cloudFile.name}"`);
            } else {
              MaterialService.saveOriginalFile(fileName, fileContent, chapterName);
              loadOriginalFiles();
              toast.success(`原文件"${fileName}"已从云端加载`);
            }
          }
        } else {
          // 加载素材文件
          const content = (cloudFile.content as any).content || '';
          
          if (copyName) {
            MaterialService.saveFile(fileName, content);
            loadMaterialFiles();
            toast.success(`已创建素材副本"${fileName}"`);
          } else {
            const existingFiles = MaterialService.getAllFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              MaterialService.updateFile(existingFile.id, fileName, content);
              loadMaterialFiles();
              toast.success(`已覆盖素材"${cloudFile.name}"`);
            } else {
              MaterialService.saveFile(fileName, content);
              loadMaterialFiles();
              toast.success(`素材"${fileName}"已从云端加载`);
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
  return <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl text-white shadow-lg">
              <Package className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">素材库</h1>
              <p className="text-body text-muted-foreground mt-1">管理写作素材文件，AI生成素材，存储素材内容</p>
            </div>
          </div>
          {user && <div className="text-caption text-muted-foreground font-medium">
              {user.email}
            </div>}
        </div>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2 mb-4">
          <Button variant="outline" size="sm" onClick={() => setShowOriginalPanel(!showOriginalPanel)} className="gap-2">
            {showOriginalPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showOriginalPanel ? '隐藏' : '显示'}原文件面板
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowFilesPanel(!showFilesPanel)} className="gap-2">
            {showFilesPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showFilesPanel ? '隐藏' : '显示'}素材文件面板
          </Button>
          <Button variant="outline" size="sm" onClick={() => setApiKeyDialogOpen(true)} className="gap-2">
            <Key className="w-4 h-4" />
            设置 API Key
          </Button>
          <Button size="sm" onClick={handleGenerateOutline} disabled={isGenerating} className="gap-2 ml-auto">
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成素材'}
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
          {/* 左栏：原文件（素材） */}
          {showOriginalPanel && <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>原文件（素材）</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setImportDialogOpen(true)} className="gap-1">
                        <Upload className="w-4 h-4" />
                        导入TXT文件
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {originalFiles.length === 0 ? <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无原素材文件</h3>
                          <p className="text-sm text-muted-foreground">
                            通过导入TXT文件添加原始素材
                          </p>
                        </div>
                      </div> : <div className="space-y-2">
                        {originalFiles.map(file => <div key={file.id} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors group">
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
                                  onClick={() => handleEditOriginalFile(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.chapterName}
                                    fileType="material"
                                    fileSubtype="original"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleDeleteOriginalFile(file.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>)}
                      </div>}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>}

          {/* 右栏：素材文件库 */}
          {showFilesPanel && <div className={`${showOriginalPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Package className="w-5 h-5 text-primary" />
                      <span>素材文件库</span>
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
                    {materialFiles.length === 0 ? <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <Package className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无素材文件</h3>
                          <p className="text-sm text-muted-foreground">
                            通过AI生成素材并保存到此处
                          </p>
                        </div>
                      </div> : <div className="space-y-2">
                        {materialFiles.map(file => <div key={file.id} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors group">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="font-medium text-sm mb-1">
                                  {file.name}
                                </div>
                                <p className="text-xs text-muted-foreground mb-2">
                                  {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                                </p>
                                <p className="text-xs text-muted-foreground line-clamp-3">
                                  {file.content.substring(0, 150)}...
                                </p>
                              </div>
                              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleEditMaterialFile(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="material"
                                    fileSubtype="generated"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => handleDeleteMaterialFile(file.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>)}
                      </div>}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>}

          {/* 当两个面板都隐藏时的提示 */}
          {!showOriginalPanel && !showFilesPanel && <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示原文件面板或素材文件面板
                  </p>
                </div>
              </div>
            </div>}
        </div>

        {/* API密钥设置对话框 */}
        <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>API密钥设置</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                素材生成的API密钥目前仅支持在后台设置。如需修改API密钥，请联系系统管理员。
              </p>
            </div>
            <DialogFooter>
              <Button onClick={() => setApiKeyDialogOpen(false)}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑原文件对话框 */}
        <Dialog open={editOriginalDialogOpen} onOpenChange={setEditOriginalDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>编辑原素材文件</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editChapterName">章节名称</Label>
                <Input
                  id="editChapterName"
                  value={editOriginalChapter}
                  onChange={(e) => setEditOriginalChapter(e.target.value)}
                  placeholder="请输入章节名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editFileName">文件名</Label>
                <Input
                  id="editFileName"
                  value={editOriginalName}
                  onChange={(e) => setEditOriginalName(e.target.value)}
                  placeholder="请输入文件名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editContent">内容</Label>
                <Textarea
                  id="editContent"
                  value={editOriginalContent}
                  onChange={(e) => setEditOriginalContent(e.target.value)}
                  placeholder="请输入内容"
                  className="min-h-[300px] font-mono text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditOriginalDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSaveEditedOriginalFile}>
                  保存
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 编辑素材文件对话框 */}
        <Dialog open={editMaterialDialogOpen} onOpenChange={setEditMaterialDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>编辑素材文件</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editMaterialName">文件名</Label>
                <Input
                  id="editMaterialName"
                  value={editMaterialName}
                  onChange={(e) => setEditMaterialName(e.target.value)}
                  placeholder="请输入文件名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editMaterialContent">内容</Label>
                <Textarea
                  id="editMaterialContent"
                  value={editMaterialContent}
                  onChange={(e) => setEditMaterialContent(e.target.value)}
                  placeholder="请输入内容"
                  className="min-h-[300px] font-mono text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditMaterialDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSaveEditedMaterialFile}>
                  保存
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* AI生成对话框 */}
        <FullScreenGenerationDialog
          isOpen={isGenerateDialogOpen}
          onClose={closeGenerateDialog}
          isGenerating={isGenerating}
          libraryType="material"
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
          configPanel={
            <MaterialConfigPanel
              wordCount={wordCount}
              onWordCountChange={setWordCount}
            />
          }
          recommendedContexts={[
            { type: 'material', side: 'left', hint: '推荐使用原文件（素材）' }
          ]}
        />

        {/* 文件导入对话框 */}
        <MaterialImportDialog open={importDialogOpen} onOpenChange={setImportDialogOpen} onImport={handleImport} />

        {/* 新建文件对话框 */}
        <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>新建素材文件</DialogTitle>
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
    </V2Layout>;
};
export default MaterialLibrary;