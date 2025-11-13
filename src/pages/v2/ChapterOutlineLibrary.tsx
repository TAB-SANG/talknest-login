import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Trash2, Edit, Key, Cloud, Maximize2 } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { useSimpleChapterRules } from '@/hooks/simple-rule/useSimpleChapterRules';
import { useAuth } from '@/hooks/useAuth';
import SimpleRuleForm from '@/components/simple-rule/SimpleRuleForm';
import SimpleRuleCard from '@/components/simple-rule/SimpleRuleCard';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { ChapterOutlineConfigPanel } from '@/components/v2/novel/ChapterOutlineConfigPanel';
import { SimpleRule } from '@/types/simpleRule';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { ChapterOutlineFileService } from '@/services/ChapterOutlineFileService';
import { useSimpleChapterOutlineGeneration } from '@/hooks/outline/useSimpleChapterOutlineGeneration';
import { ChapterOutlineFile } from '@/types/outline';
import { ContentViewEditDialog } from '@/components/v2/novel/ContentViewEditDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation, useNavigate } from 'react-router-dom';
import { CloudFile } from '@/services/UnifiedCloudService';

const ChapterOutlineLibrary = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [editingRule, setEditingRule] = useState<SimpleRule | null>(null);
  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [showRulesPanel, setShowRulesPanel] = useState(true);
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [chapterFiles, setChapterFiles] = useState<ChapterOutlineFile[]>([]);
  const [editingFile, setEditingFile] = useState<ChapterOutlineFile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isApiKeyDialogOpen, setIsApiKeyDialogOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [totalChapters, setTotalChapters] = useState(100);

  const {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    isMinimized,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  } = useSimpleChapterOutlineGeneration();

  const {
    rules,
    selectedRules,
    loading,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules
  } = useSimpleChapterRules();

  // 加载章纲文件
  useEffect(() => {
    loadChapterFiles();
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
        
        if (fileSubtype === 'rules') {
          // 加载规则文件
          const content = cloudFile.content as any;
          const rulesData = content.rules || [];
          
          if (copyName) {
            toast.success(`已创建规则副本"${fileName}"`);
          } else {
            rulesData.forEach((rule: SimpleRule) => {
              addRule(rule);
            });
            toast.success(`已覆盖加载规则"${cloudFile.name}"`);
          }
        } else {
          // 加载生成的章纲文件
          const content = (cloudFile.content as any).textContent || '';
          
          if (copyName) {
            const success = ChapterOutlineFileService.saveFile(fileName, content);
            if (success) {
              loadChapterFiles();
              toast.success(`已创建章纲副本"${fileName}"`);
            }
          } else {
            const existingFiles = ChapterOutlineFileService.getAllFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              const success = ChapterOutlineFileService.updateTextContent(existingFile.id, content);
              if (success) {
                loadChapterFiles();
                toast.success(`已覆盖章纲"${cloudFile.name}"`);
              }
            } else {
              const success = ChapterOutlineFileService.saveFile(fileName, content);
              if (success) {
                loadChapterFiles();
                toast.success(`章纲"${fileName}"已从云端加载`);
              }
            }
          }
        }
        
        navigate(location.pathname, { replace: true, state: {} });
      } catch (error) {
        console.error('加载云端文件失败:', error);
        toast.error('从云端加载文件时出错');
      }
    }
  }, [location.state, navigate, addRule]);

  const loadChapterFiles = () => {
    const files = ChapterOutlineFileService.getSortedFiles();
    setChapterFiles(files);
  };

  // 添加规则处理
  const handleAddRule = () => {
    setEditingRule(null);
    setRuleFormOpen(true);
  };

  // 编辑规则处理  
  const handleEditRule = (rule: SimpleRule) => {
    setEditingRule(rule);
    setRuleFormOpen(true);
  };

  // 删除规则处理
  const handleDeleteRule = (rule: SimpleRule) => {
    deleteRule(rule);
  };

  // 规则表单保存成功
  const handleRuleFormSuccess = (rule: SimpleRule) => {
    if (editingRule) {
      updateRule(rule);
    } else {
      addRule(rule);
    }
    setRuleFormOpen(false);
    setEditingRule(null);
  };

  // 生成章纲处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // 保存生成的章纲
  const handleSaveOutline = async (title: string, content: string) => {
    try {
      const success = ChapterOutlineFileService.saveFile(title, content);
      if (success) {
        toast.success('章纲保存成功');
        loadChapterFiles();
        closeGenerateDialog();
        return true;
      } else {
        toast.error('保存章纲失败');
        return false;
      }
    } catch (error) {
      console.error('保存章纲失败:', error);
      toast.error('保存章纲失败');
      return false;
    }
  };

  // 删除章纲文件
  const handleDeleteFile = (id: string) => {
    const success = ChapterOutlineFileService.deleteFile(id);
    if (success) {
      toast.success('删除成功');
      loadChapterFiles();
    } else {
      toast.error('删除失败');
    }
  };

  // 编辑章纲文件
  const handleEditFile = (file: ChapterOutlineFile) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
  };

  // 保存编辑后的章纲
  const handleSaveEditedFile = async (content: string) => {
    if (!editingFile) return;
    
    try {
      const success = ChapterOutlineFileService.updateTextContent(editingFile.id, content);
      if (success) {
        toast.success('章纲更新成功');
        loadChapterFiles();
        setIsEditDialogOpen(false);
        setEditingFile(null);
      } else {
        toast.error('章纲更新失败');
      }
    } catch (error) {
      console.error('保存章纲失败:', error);
      toast.error('保存章纲失败');
    }
  };

  // 打开 API Key 设置对话框
  const handleOpenApiKeyDialog = () => {
    setIsApiKeyDialogOpen(true);
    setApiKeyInput('');
  };

  // 新建章纲文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const success = ChapterOutlineFileService.saveFile(newFileName, '');
      if (success) {
        toast.success('新建章纲文件成功');
        loadChapterFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建章纲文件失败');
      }
    } catch (error) {
      console.error('新建章纲文件失败:', error);
      toast.error('新建章纲文件失败');
    }
  };


  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl text-white shadow-lg">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">章纲库</h1>
              <p className="text-body text-muted-foreground mt-1">管理章纲规则，AI生成章纲，存储章纲文件</p>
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
            onClick={() => setShowRulesPanel(!showRulesPanel)}
            className="gap-2"
          >
            {showRulesPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showRulesPanel ? '隐藏' : '显示'}规则面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilesPanel(!showFilesPanel)}
            className="gap-2"
          >
            {showFilesPanel ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {showFilesPanel ? '隐藏' : '显示'}文件面板
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenApiKeyDialog}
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
            {isGenerating ? '生成中...' : 'AI生成章纲'}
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
          {/* 左栏：章纲规则管理 */}
          {showRulesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5 text-primary" />
                      <span>章纲规则</span>
                    </div>
                    <div className="flex gap-2">
                      {user && rules.length > 0 && (
                        <CloudUploadButton
                          data={{ rules }}
                          fileName="章纲规则"
                          fileType="chapter"
                          fileSubtype="rules"
                          variant="ghost"
                          size="sm"
                        />
                      )}
                      <Button 
                        size="sm" 
                        onClick={handleAddRule}
                        className="gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        添加
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {rules.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <Settings className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无章纲规则</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            添加规则来定义章纲生成的要求，支持自由文本描述
                          </p>
                          <Button 
                            onClick={handleAddRule}
                            className="gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            添加第一个规则
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {rules.map((rule) => (
                          <SimpleRuleCard
                            key={rule.id}
                            rule={rule}
                            onEdit={handleEditRule}
                            onDelete={handleDeleteRule}
                          />
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 右栏：章纲文件库 */}
          {showFilesPanel && (
            <div className={`${showRulesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>章纲文件库</span>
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
                    {chapterFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无章纲文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用 AI 生成章纲后，将自动保存到此处
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {chapterFiles.map((file) => (
                          <Card key={file.id} className="p-3 hover:bg-accent/50 transition-colors">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate mb-1">{file.name}</h4>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                                  <span>•</span>
                                  <span>{file.textContent?.length || 0} 字</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditFile(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="chapter"
                                    fileSubtype="generated"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteFile(file.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 当两个面板都隐藏时的提示 */}
          {!showRulesPanel && !showFilesPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <Calendar className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示规则面板或文件面板
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 规则编辑对话框 */}
        <SimpleRuleForm
          open={ruleFormOpen}
          onOpenChange={setRuleFormOpen}
          editingRule={editingRule}
          onSuccess={handleRuleFormSuccess}
          type="chapter"
        />

        {/* AI生成对话框 */}
        <FullScreenGenerationDialog
          isOpen={isGenerateDialogOpen}
          onClose={closeGenerateDialog}
          isGenerating={isGenerating}
          libraryType="chapter"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
          onGenerate={(prompt, contexts) => generateOutline(prompt, contexts, 200)}
          onContinueConversation={async (message, history) => {
            // 章纲库暂不支持继续对话
          }}
          conversationHistory={[]}
          onSaveContent={async (content, title) => {
            await handleSaveOutline(title, content);
          }}
          isMinimized={isMinimized}
          onMinimize={minimizeDialog}
          onAbort={abortGeneration}
          showConfigPanel={true}
          configPanel={
            <ChapterOutlineConfigPanel
              totalChapters={totalChapters}
              onTotalChaptersChange={setTotalChapters}
            />
          }
          recommendedContexts={[
            { type: 'detailed', side: 'right', hint: '推荐使用生成的细纲' },
            { type: 'chapter', side: 'left', hint: '推荐使用章纲规则' }
          ]}
        />

        {/* 编辑章纲对话框 */}
        <ContentViewEditDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          content={editingFile?.textContent || ''}
          title={editingFile?.name || ''}
          libraryType="chapter"
          onSave={handleSaveEditedFile}
        />

        {/* API Key 设置对话框 */}
        <Dialog open={isApiKeyDialogOpen} onOpenChange={setIsApiKeyDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>API密钥设置</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                章纲生成的API密钥目前仅支持在后台设置。如需修改API密钥，请联系系统管理员。
              </p>
            </div>
            <DialogFooter>
              <Button onClick={() => setIsApiKeyDialogOpen(false)}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 新建文件对话框 */}
        <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>新建章纲文件</DialogTitle>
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

export default ChapterOutlineLibrary;