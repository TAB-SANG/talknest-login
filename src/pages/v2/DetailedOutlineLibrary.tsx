import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, List, ChevronLeft, ChevronRight, Trash2, Edit, Key, Loader2 } from 'lucide-react';
import { useSimpleDetailedRules } from '@/hooks/simple-rule/useSimpleDetailedRules';
import { useAuth } from '@/hooks/useAuth';
import SimpleRuleForm from '@/components/simple-rule/SimpleRuleForm';
import SimpleRuleCard from '@/components/simple-rule/SimpleRuleCard';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';
import { SimpleRule } from '@/types/simpleRule';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { DetailedOutlineFileService } from '@/services/DetailedOutlineFileService';
import { useDetailedOutlineGeneration } from '@/hooks/outline/useDetailedOutlineGeneration';
import { OutlineFile } from '@/types/outline';
import { ContentViewEditDialog } from '@/components/v2/novel/ContentViewEditDialog';
import { DetailedOutlineConfigDialog } from '@/components/v2/novel/DetailedOutlineConfigDialog';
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

const DetailedOutlineLibrary = () => {
  const { user } = useAuth();
  const [editingRule, setEditingRule] = useState<SimpleRule | null>(null);
  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [showRulesPanel, setShowRulesPanel] = useState(true);
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [detailedFiles, setDetailedFiles] = useState<OutlineFile[]>([]);
  const [editingFile, setEditingFile] = useState<OutlineFile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isApiKeyDialogOpen, setIsApiKeyDialogOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [outlineContentForConfig, setOutlineContentForConfig] = useState(''); // 大纲内容

  const {
    isGenerating,
    isGenerateDialogOpen,
    isConfigDialogOpen,
    generatedOutline,
    config,
    progress,
    openConfigDialog,
    closeConfigDialog,
    startGeneration,
    resumeGeneration,
    openGenerateDialog,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
  } = useDetailedOutlineGeneration();

  const {
    rules,
    selectedRules,
    loading,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules
  } = useSimpleDetailedRules();

  // 加载细纲文件
  useEffect(() => {
    loadDetailedFiles();
  }, []);

  const loadDetailedFiles = () => {
    const files = DetailedOutlineFileService.getSortedFiles();
    setDetailedFiles(files);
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

  // 生成细纲处理 - 先获取大纲内容，然后打开配置对话框
  const handleGenerateOutline = () => {
    // TODO: 这里需要用户选择或输入大纲内容
    // 暂时使用空字符串，实际应该从大纲库或用户输入获取
    setOutlineContentForConfig('');
    openConfigDialog();
  };

  // 配置完成后开始生成
  const handleConfirmConfig = (totalChapters: number, totalWords: number, outlineContent: string) => {
    startGeneration(totalChapters, totalWords, outlineContent);
  };

  // 保存生成的细纲
  const handleSaveOutline = async (title: string, content: string) => {
    try {
      const success = DetailedOutlineFileService.saveFile(title, content);
      if (success) {
        toast.success('细纲保存成功');
        loadDetailedFiles();
        closeGenerateDialog();
        return true;
      } else {
        toast.error('保存细纲失败');
        return false;
      }
    } catch (error) {
      console.error('保存细纲失败:', error);
      toast.error('保存细纲失败');
      return false;
    }
  };

  // 删除细纲文件
  const handleDeleteFile = (id: string) => {
    const success = DetailedOutlineFileService.deleteFile(id);
    if (success) {
      toast.success('删除成功');
      loadDetailedFiles();
    } else {
      toast.error('删除失败');
    }
  };

  // 编辑细纲文件
  const handleEditFile = (file: OutlineFile) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
  };

  // 保存编辑后的细纲
  const handleSaveEditedFile = async (content: string) => {
    if (!editingFile) return;
    
    try {
      const success = DetailedOutlineFileService.updateOutlineContent(editingFile.id, content);
      if (success) {
        toast.success('细纲更新成功');
        loadDetailedFiles();
        setIsEditDialogOpen(false);
        setEditingFile(null);
      } else {
        toast.error('细纲更新失败');
      }
    } catch (error) {
      console.error('保存细纲失败:', error);
      toast.error('保存细纲失败');
    }
  };

  // 打开 API Key 设置对话框
  const handleOpenApiKeyDialog = () => {
    setIsApiKeyDialogOpen(true);
    setApiKeyInput('');
  };

  // 新建细纲文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const success = DetailedOutlineFileService.saveFile(newFileName, '');
      if (success) {
        toast.success('新建细纲文件成功');
        loadDetailedFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建细纲文件失败');
      }
    } catch (error) {
      console.error('新建细纲文件失败:', error);
      toast.error('新建细纲文件失败');
    }
  };


  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg text-white">
              <List className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">细纲库</h1>
              <p className="text-muted-foreground">管理细纲规则，AI生成细纲，存储细纲文件</p>
            </div>
          </div>
          {user && (
            <div className="text-sm text-muted-foreground">
              用户: {user.email}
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
            {isGenerating ? '生成中...' : 'AI生成细纲'}
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：细纲规则管理 */}
          {showRulesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5 text-primary" />
                      细纲规则
                    </div>
                    <div className="flex gap-2">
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
                          <h3 className="font-medium mb-2">暂无细纲规则</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            添加规则来定义细纲生成的要求，支持自由文本描述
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

          {/* 右栏：细纲文件库 */}
          {showFilesPanel && (
            <div className={`${showRulesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      细纲文件库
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
                    {detailedFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无细纲文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用 AI 生成细纲后，将自动保存到此处
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {detailedFiles.map((file) => (
                          <Card key={file.id} className="p-3 hover:bg-accent/50 transition-colors">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium truncate mb-1">{file.name}</h4>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                                  <span>•</span>
                                  <span>{file.outlineContent?.length || 0} 字</span>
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
                  <List className="w-8 h-8 text-muted-foreground" />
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
          type="detailed"
        />


        {/* 细纲生成配置对话框 */}
        <DetailedOutlineConfigDialog
          open={isConfigDialogOpen}
          onClose={closeConfigDialog}
          onConfirm={handleConfirmConfig}
          outlineContent={outlineContentForConfig}
        />

        {/* 细纲生成进度对话框 */}
        <Dialog open={isGenerateDialogOpen} onOpenChange={closeGenerateDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>细纲生成进度</DialogTitle>
              {config && (
                <DialogDescription>
                  总计10段，每段约{config.wordsPerSegment}字 | 当前: {progress.current}/{progress.total}
                </DialogDescription>
              )}
            </DialogHeader>

            <div className="space-y-4">
              {/* 进度指示 */}
              {isGenerating && (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-medium">
                      正在生成 {progress.currentRange}...
                    </span>
                  </div>
                  <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${(progress.current / progress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* 生成内容实时显示 */}
              <ScrollArea className="h-[400px] w-full rounded-lg border p-4">
                <div className="whitespace-pre-wrap text-sm">
                  {generatedOutline || '等待生成...'}
                </div>
              </ScrollArea>
            </div>

            <DialogFooter>
              {progress.status === 'error' && config && (
                <Button
                  variant="outline"
                  onClick={() => resumeGeneration(progress.current, outlineContentForConfig)}
                >
                  从第{progress.current + 1}段继续
                </Button>
              )}
              <Button
                variant="outline"
                onClick={closeGenerateDialog}
                disabled={isGenerating}
              >
                关闭
              </Button>
              {progress.status === 'success' && (
                <Button onClick={() => {
                  setIsNewFileDialogOpen(true);
                  closeGenerateDialog();
                }}>
                  保存细纲
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 编辑细纲对话框 */}
        <ContentViewEditDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          content={editingFile?.outlineContent || ''}
          title={editingFile?.name || ''}
          libraryType="detailed"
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
                细纲生成的API密钥目前仅支持在后台设置。如需修改API密钥，请联系系统管理员。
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
              <DialogTitle>新建细纲文件</DialogTitle>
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

export default DetailedOutlineLibrary;