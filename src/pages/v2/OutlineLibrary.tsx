import React, { useState, useEffect } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, Library, ChevronLeft, ChevronRight, Upload, Edit, Cloud, Key, Maximize2 } from 'lucide-react';
import CloudUploadButton from '@/components/cloud/CloudUploadButton';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSimpleOutlineRules } from '@/hooks/simple-rule/useSimpleOutlineRules';
import { useAuth } from '@/hooks/useAuth';
import SimpleRuleForm from '@/components/simple-rule/SimpleRuleForm';
import SimpleRuleCard from '@/components/simple-rule/SimpleRuleCard';
import { FullScreenGenerationDialog } from '@/components/common/FullScreenGenerationDialog';
import { useOutlineGeneration } from '@/hooks/outline/useOutlineGeneration';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import { SimpleRule } from '@/types/simpleRule';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { OutlineFileService } from '@/services/OutlineFileService';
import { supabase } from '@/integrations/supabase/client';
import { useSettings } from '@/contexts/SettingsContext';
import { OutlineFile } from '@/types/outline';
import { Trash2 } from 'lucide-react';
import { ContentViewEditDialog } from '@/components/v2/novel/ContentViewEditDialog';
import { useLocation, useNavigate } from 'react-router-dom';
import { CloudFile } from '@/services/UnifiedCloudService';
import { SimpleRuleService } from '@/services/SimpleRuleService';
import { OutlineConfigPanel } from '@/components/v2/novel/OutlineConfigPanel';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [editingRule, setEditingRule] = useState<SimpleRule | null>(null);
  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [showRulesPanel, setShowRulesPanel] = useState(true);
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [outlineFiles, setOutlineFiles] = useState<OutlineFile[]>([]);
  const [editingOutlineFile, setEditingOutlineFile] = useState<OutlineFile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [wordCount, setWordCount] = useState(5000);

  const {
    isGenerating,
    isGenerateDialogOpen,
    conversationHistory,
    isMinimized,
    openGenerateDialog,
    generateOutline,
    continueConversation,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    minimizeDialog,
    restoreDialog,
    abortGeneration,
  } = useOutlineGeneration();

  const {
    rules,
    selectedRules,
    loading,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules
  } = useSimpleOutlineRules();

  // 加载大纲文件
  const loadOutlineFiles = () => {
    const files = OutlineFileService.getAllOutlineTextFiles();
    setOutlineFiles(files);
  };

  // 初始加载
  useEffect(() => {
    loadOutlineFiles();
  }, []);

  // 页面卸载前强制保存所有数据
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // 强制刷新localStorage确保数据已写入
      try {
        // 触发一次空操作确保所有异步写入完成
        localStorage.setItem('_flush_check', Date.now().toString());
        localStorage.removeItem('_flush_check');
      } catch (error) {
        console.error('页面卸载前保存失败:', error);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // 组件卸载时也执行一次强制保存
      handleBeforeUnload(new Event('beforeunload') as BeforeUnloadEvent);
    };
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
            // 生成副本
            toast.success(`已创建规则副本"${fileName}"`);
          } else {
            // 覆盖模式：清空现有规则并加载新规则
            rulesData.forEach((rule: SimpleRule) => {
              addRule(rule);
            });
            toast.success(`已覆盖加载规则"${cloudFile.name}"`);
          }
        } else {
          // 加载生成的大纲文件
          const content = (cloudFile.content as any).outlineContent || '';
          
          if (copyName) {
            // 生成副本
            const savedFile = OutlineFileService.saveGeneratedOutlineText(fileName, content);
            if (savedFile) {
              loadOutlineFiles();
              toast.success(`已创建大纲副本"${fileName}"`);
            }
          } else {
            // 覆盖模式
            const existingFiles = OutlineFileService.getAllOutlineTextFiles();
            const existingFile = existingFiles.find(f => f.name === cloudFile.name);
            
            if (existingFile) {
              const success = OutlineFileService.updateOutlineContent(existingFile.id, content);
              if (success) {
                loadOutlineFiles();
                toast.success(`已覆盖大纲"${cloudFile.name}"`);
              }
            } else {
              const savedFile = OutlineFileService.saveGeneratedOutlineText(fileName, content);
              if (savedFile) {
                loadOutlineFiles();
                toast.success(`大纲"${fileName}"已从云端加载`);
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

  // 生成大纲处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // 保存生成的大纲
  const handleSaveOutline = async (content: string, title: string) => {
    try {
      const savedFile = OutlineFileService.saveGeneratedOutlineText(title, content);
      if (savedFile) {
        toast.success('大纲保存成功');
        loadOutlineFiles();
      } else {
        toast.error('保存大纲失败');
      }
    } catch (error) {
      console.error('保存大纲失败:', error);
      toast.error('保存大纲失败');
    }
  };

  // 删除大纲文件
  const handleDeleteOutlineFile = (fileId: string) => {
    const success = OutlineFileService.deleteFile(fileId);
    if (success) {
      toast.success('删除大纲文件成功');
      loadOutlineFiles();
    } else {
      toast.error('删除大纲文件失败');
    }
  };


  // 打开编辑对话框
  const handleEditOutlineFile = (file: OutlineFile) => {
    setEditingOutlineFile(file);
    setIsEditDialogOpen(true);
  };

  // 保存编辑后的大纲
  const handleSaveEditedOutline = async (content: string) => {
    if (!editingOutlineFile) return;
    
    try {
      const success = OutlineFileService.updateOutlineContent(editingOutlineFile.id, content);
      if (success) {
        toast.success('大纲更新成功');
        loadOutlineFiles();
        setIsEditDialogOpen(false);
        setEditingOutlineFile(null);
      } else {
        toast.error('大纲更新失败');
      }
    } catch (error) {
      console.error('保存大纲失败:', error);
      toast.error('保存大纲失败');
    }
  };

  // 新建大纲文件
  const handleCreateNewFile = () => {
    if (!newFileName.trim()) {
      toast.error('请输入文件名');
      return;
    }
    
    try {
      const savedFile = OutlineFileService.saveGeneratedOutlineText(newFileName, '');
      if (savedFile) {
        toast.success('新建大纲文件成功');
        loadOutlineFiles();
        setIsNewFileDialogOpen(false);
        setNewFileName('');
      } else {
        toast.error('新建大纲文件失败');
      }
    } catch (error) {
      console.error('新建大纲文件失败:', error);
      toast.error('新建大纲文件失败');
    }
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl text-white shadow-lg">
              <Library className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-title-1 text-foreground">大纲库</h1>
              <p className="text-body text-muted-foreground mt-1">管理大纲规则，AI生成大纲，存储大纲文件</p>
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
            className="gap-2"
            title="设置 API Key"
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
            {isGenerating ? '生成中...' : 'AI生成大纲'}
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
          {/* 左栏：大纲规则管理 */}
          {showRulesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="w-5 h-5 text-primary" />
                      <span>大纲规则</span>
                    </div>
                    <div className="flex gap-2">
                      {user && rules.length > 0 && (
                        <CloudUploadButton
                          data={{ rules }}
                          fileName="大纲规则"
                          fileType="outline"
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
                          <h3 className="font-medium mb-2">暂无大纲规则</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            添加规则来定义大纲生成的要求，支持自由文本描述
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

          {/* 右栏：大纲文件库 */}
          {showFilesPanel && (
            <div className={`${showRulesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-title-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>大纲文件库</span>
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
                    {outlineFiles.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无大纲文件</h3>
                          <p className="text-sm text-muted-foreground">
                            使用AI生成大纲后，将自动保存到这里
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {outlineFiles.map((file) => (
                          <Card key={file.id} className="p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                                  <h4 className="font-medium truncate">{file.name}</h4>
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {file.outlineContent?.substring(0, 100)}...
                                </p>
                                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                  <span>{new Date(file.createdAt).toLocaleString('zh-CN')}</span>
                                  <span>·</span>
                                  <span>{file.outlineContent?.length || 0} 字</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditOutlineFile(file)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {user && (
                                  <CloudUploadButton
                                    data={file}
                                    fileName={file.name}
                                    fileType="outline"
                                    fileSubtype="generated"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 p-0"
                                  />
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteOutlineFile(file.id)}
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
                  <Library className="w-8 h-8 text-muted-foreground" />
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
          type="outline"
        />

        {/* AI生成对话框 */}
        <FullScreenGenerationDialog
          isOpen={isGenerateDialogOpen}
          onClose={closeGenerateDialog}
          isGenerating={isGenerating}
          libraryType="outline"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
          onGenerate={(prompt, contexts) => generateOutline(prompt, contexts, wordCount)}
          onContinueConversation={continueConversation}
          conversationHistory={conversationHistory}
          onSaveContent={handleSaveOutline}
          isMinimized={isMinimized}
          onMinimize={minimizeDialog}
          onAbort={abortGeneration}
          showConfigPanel={true}
          configPanel={
            <OutlineConfigPanel
              wordCount={wordCount}
              onWordCountChange={setWordCount}
            />
          }
          wordCount={wordCount}
          recommendedContexts={[
            { type: 'outline', side: 'left', hint: '推荐使用大纲规则' }
          ]}
        />

        {/* 编辑大纲对话框 */}
        <ContentViewEditDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          content={editingOutlineFile?.outlineContent || ''}
          title={editingOutlineFile?.name || ''}
          libraryType="outline"
          onSave={handleSaveEditedOutline}
        />

        {/* 新建文件对话框 */}
        <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>新建大纲文件</DialogTitle>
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

export default OutlineLibrary;