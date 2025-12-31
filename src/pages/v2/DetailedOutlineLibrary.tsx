import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, List, ChevronLeft, ChevronRight, Trash2, Edit, Key, Loader2, Cloud, Maximize2 } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { useSimpleDetailedRules } from '@/hooks/simple-rule/useSimpleDetailedRules';
import { useAuth } from '@/hooks/useAuth';
import SimpleRuleForm from '@/components/simple-rule/SimpleRuleForm';
import SimpleRuleCard from '@/components/simple-rule/SimpleRuleCard';
import { SimpleRule } from '@/types/simpleRule';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { DetailedOutlineFileService } from '@/services/DetailedOutlineFileService';
import { useDetailedOutlineGeneration } from '@/hooks/outline/useDetailedOutlineGeneration';
import { OutlineFile } from '@/types/outline';
import { ContentViewEditDialog } from '@/components/v2/novel/ContentViewEditDialog';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { DetailedOutlineConfigPanel } from '@/components/v2/novel/DetailedOutlineConfigPanel';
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

const DetailedOutlineLibrary = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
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
    generatedOutline,
    conversationHistory,
    totalChapters,
    totalNovelWords,
    volumeCount,
    wordsPerVolume,
    currentBatch,
    totalBatches,
    isMinimized,
    setTotalChapters,
    setTotalNovelWords,
    setVolumeCount,
    setWordsPerVolume,
    openGenerateDialog,
    closeGenerateDialog,
    startGeneration,
    continueConversation,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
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

  // 加载卷岗文件
  useEffect(() => {
    loadDetailedFiles();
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
          const content = (cloudFile.content as any).outlineContent || '';
          
          if (copyName) {
            const success = DetailedOutlineFileService.saveFile(fileName, content);
            if (success) {
              loadDetailedFiles();
              toast.success(`已创建卷岗副本"${fileName}"`);
            }
          } else {
            const existingFiles = DetailedOutlineFileService.getAllFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              const success = DetailedOutlineFileService.updateOutlineContent(existingFile.id, content);
              if (success) {
                loadDetailedFiles();
                toast.success(`已覆盖卷岗"${cloudFile.name}"`);
              }
            } else {
              const success = DetailedOutlineFileService.saveFile(fileName, content);
              if (success) {
                loadDetailedFiles();
                toast.success(`卷岗"${fileName}"已从云端加载`);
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

  // 生成卷岗处理 - 打开配置对话框
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // 保存生成的卷岗 - 参数顺序为(content, title)以匹配FullScreenGenerationDialog
  const handleSaveOutline = async (content: string, title: string) => {
    try {
      const success = DetailedOutlineFileService.saveFile(title, content);
      if (success) {
        toast.success('卷岗保存成功');
        loadDetailedFiles();
        closeGenerateDialog();
      } else {
        toast.error('保存卷岗失败');
      }
    } catch (error) {
      console.error('保存卷岗失败:', error);
      toast.error('保存卷岗失败');
    }
  };

  // 删除卷岗文件
  const handleDeleteFile = (id: string) => {
    const success = DetailedOutlineFileService.deleteFile(id);
    if (success) {
      toast.success('删除成功');
      loadDetailedFiles();
    } else {
      toast.error('删除失败');
    }
  };

  // 编辑卷岗文件
  const handleEditFile = (file: OutlineFile) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
  };

  // 保存编辑后的卷岗
  const handleSaveEditedFile = async (content: string) => {
    if (!editingFile) return;
    
    try {
      const success = DetailedOutlineFileService.updateOutlineContent(editingFile.id, content);
      if (success) {
        toast.success('卷岗更新成功');
        loadDetailedFiles();
        setIsEditDialogOpen(false);
        setEditingFile(null);
      } else {
        toast.error('卷岗更新失败');
      }
    } catch (error) {
      console.error('保存卷岗失败:', error);
      toast.error('保存卷岗失败');
    }
  };

  // 打开 API Key 设置对话框
  const handleOpenApiKeyDialog = () => {
    setIsApiKeyDialogOpen(true);
    setApiKeyInput('');
  };

  // 新建卷岗文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const success = DetailedOutlineFileService.saveFile(newFileName, '');
      if (success) {
        toast.success('新建卷岗文件成功');
        loadDetailedFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建卷岗文件失败');
      }
    } catch (error) {
      console.error('新建卷岗文件失败:', error);
      toast.error('新建卷岗文件失败');
    }
  };


  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-fuchsia-600 rounded-xl text-white shadow-lg">
              <List className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">卷岗库</h1>
              <p className="text-body text-muted-foreground mt-1">管理卷岗规则，AI生成卷岗，存储卷岗文件</p>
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
            {isGenerating ? '生成中...' : 'AI生成卷岗'}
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
          {/* 左栏：卷岗规则管理 */}
          {showRulesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5 text-primary" />
                      <span>卷岗规则</span>
                    </div>
                    <div className="flex gap-2">
                      {user && rules.length > 0 && (
                        <CloudUploadButton
                          data={{ rules }}
                          fileName="卷岗规则"
                          fileType="detailed"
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
                          <h3 className="font-medium mb-2">暂无卷岗规则</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            添加规则来定义卷岗生成的要求，支持自由文本描述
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

          {/* 右栏：卷岗文件库 */}
          {showFilesPanel && (
            <div className={`${showRulesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>卷岗文件库</span>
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
                          <h3 className="font-medium mb-2">暂无卷岗文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用 AI 生成卷岗后，将自动保存到此处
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
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="detailed"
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


        {/* 卷岗生成对话框 - 统一使用 FullScreenGenerationDialog */}
        <FullScreenGenerationDialog
          isOpen={isGenerateDialogOpen}
          onClose={closeGenerateDialog}
          isGenerating={isGenerating}
          libraryType="detailed"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
          onGenerate={startGeneration}
          onContinueConversation={continueConversation}
          conversationHistory={conversationHistory}
          onSaveContent={handleSaveOutline}
          currentBatch={currentBatch}
          totalBatches={totalBatches}
          isMinimized={isMinimized}
          onMinimize={minimizeDialog}
          onAbort={abortGeneration}
          showConfigPanel={true}
          configPanel={
            <DetailedOutlineConfigPanel
              totalChapters={totalChapters}
              totalNovelWords={totalNovelWords}
              volumeCount={volumeCount}
              wordsPerVolume={wordsPerVolume}
              onChaptersChange={setTotalChapters}
              onNovelWordsChange={setTotalNovelWords}
              onVolumeCountChange={setVolumeCount}
              onWordsPerVolumeChange={setWordsPerVolume}
            />
          }
          recommendedContexts={[
            { type: 'outline', side: 'right', hint: '推荐使用生成的大纲' },
            { type: 'detailed', side: 'left', hint: '推荐使用卷岗规则' }
          ]}
        />

        {/* 编辑卷岗对话框 */}
        <ContentViewEditDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          content={editingFile?.outlineContent || ''}
          title={editingFile?.name || ''}
          libraryType="detailed"
          onSave={handleSaveEditedFile}
        />

        {/* 新建文件对话框 */}
        <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>新建卷岗文件</DialogTitle>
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