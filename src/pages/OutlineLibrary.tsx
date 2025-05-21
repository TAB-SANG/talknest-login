
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Loader2, 
  Save, 
  Download, 
  Database,
  Plus,
  FileUp,
  FileQuestion,
  Wand2
} from 'lucide-react';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { OutlineRule } from '@/types/outline';

// Import components
import OutlineRulesTable from '@/components/outline/OutlineRulesTable';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import OutlineGenerationDialog from '@/components/outline/OutlineGenerationDialog';
import EnhancedGenerationDialog from '@/components/outline/EnhancedGenerationDialog';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineRuleForm from '@/components/outline/OutlineRuleForm';
import SaveDialog from '@/components/outline/SaveDialog';
import ExportDialog from '@/components/outline/ExportDialog';
import OutlineImportDialog from '@/components/outline/OutlineImportDialog';
import TagGenerationDialog from '@/components/outline/TagGenerationDialog';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // 使用增强的大纲操作钩子
  const {
    rules,
    fileName,
    loading,
    saveLoading,
    localOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    selectedRules,
    isGenerating,
    isRuleSelectOpen,
    exportDialogOpen,
    exportFileName,
    saveDialogOpen,
    selectedNovelForSave,
    fileInputRef,
    generatedOutline,
    setExportDialogOpen,
    setExportFileName,
    setSaveDialogOpen,
    setSelectedNovelForSave,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    handleFileUpload,
    handleUploadClick,
    saveToLocal,
    deleteLocalFile,
    renameLocalFile,
    exportRules,
    openGenerateDialog,
    toggleRuleSelection,
    generateOutline,
    saveGeneratedOutline,
    cancelRuleSelection,
    saveRulesToNovel,
    saveRulesToAiContext,
    addRule,
    updateRule,
    deleteRule,
    currentPage,
    totalPages,
    handlePageChange,
    openRuleForm,
    editRule,
    closeRuleForm,
    importRules
  } = useOutlineOperations();

  // 当前视图模式：文件模式或条目模式
  const [viewMode, setViewMode] = useState<'file' | 'entry'>('file');
  
  // 编辑规则的状态
  const [editingRule, setEditingRule] = useState<OutlineRule | null>(null);
  const [isRuleFormOpen, setIsRuleFormOpen] = useState(false);
  
  // 导入对话框状态
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  
  // 标签生成对话框状态
  const [isTagGenDialogOpen, setIsTagGenDialogOpen] = useState(false);
  const [generatedTags, setGeneratedTags] = useState<string[]>([]);
  const [isTagsGenerating, setIsTagsGenerating] = useState(false);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleOpenSaveDialog = () => {
    if (rules.length === 0) {
      toast.error('没有可保存的规则');
      return;
    }
    
    if (savedNovelOutlines.length === 0) {
      // 如果没有小说，直接保存到设置
      saveRulesToAiContext();
      return;
    }
    
    setSaveDialogOpen(true);
  };

  const handleAddRule = () => {
    setEditingRule(null);
    setIsRuleFormOpen(true);
  };

  const handleEditRule = (rule: OutlineRule) => {
    setEditingRule(rule);
    setIsRuleFormOpen(true);
  };

  const handleRuleFormSuccess = (rule: OutlineRule) => {
    if (editingRule) {
      updateRule(rule);
    } else {
      addRule(rule);
    }
    setIsRuleFormOpen(false);
  };
  
  const handleImportRules = (importedRules: OutlineRule[], fileName: string) => {
    importRules(importedRules, fileName);
  };
  
  const handleGenerateTags = async (prompt: string) => {
    setIsTagsGenerating(true);
    try {
      // 模拟API调用，将来可以接入真实的标签生成API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // 生成10个随机标签用于演示
      const demoTags = [
        "场景数量", "角色数量", "主线剧情", "支线任务",
        "情感冲突", "世界观设定", "战斗场景", "对话比例",
        "叙事视角", "关键转折", "章节长度", "时间跨度"
      ];
      
      // 随机选择6-10个标签
      const count = Math.floor(Math.random() * 5) + 6;
      const shuffled = [...demoTags].sort(() => 0.5 - Math.random());
      const selectedTags = shuffled.slice(0, count);
      
      setGeneratedTags(selectedTags);
    } catch (error) {
      console.error('生成标签失败:', error);
      toast.error('生成标签失败');
    } finally {
      setIsTagsGenerating(false);
    }
  };
  
  const handleSaveGeneratedTags = (fileName: string, tags: string[]) => {
    const tagRules = tags.map(tag => ({
      rule_name: tag,
      parameters: [Math.floor(Math.random() * 10) + 1], // 添加随机参数作为示例
      explanation: `这是关于${tag}的规则说明`
    }));
    
    importRules(tagRules, fileName);
    toast.success('标签维度已保存为大纲规则');
  };

  // 如果没有规则，显示空状态提示
  const NoRulesContent = () => (
    <div className="flex flex-col items-center justify-center h-[400px] text-center p-6">
      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
        <FileText className="h-8 w-8 text-purple-500" />
      </div>
      <h3 className="text-xl font-semibold mb-2 purple-gradient-text">没有大纲规则</h3>
      <p className="text-muted-foreground max-w-md mb-6">
        上传JSON格式的大纲规则文件，或选择已保存的大纲文件
      </p>
      <div className="flex gap-4">
        <Button 
          onClick={handleUploadClick}
          variant="outline" 
          className="gap-2 button-3d"
        >
          <Upload className="h-4 w-4" />
          上传规则文件
        </Button>
        {savedNovelOutlines.length > 0 && (
          <Button 
            variant="outline" 
            className="gap-2 button-3d"
            onClick={() => {
              if (savedNovelOutlines.length > 0) {
                loadRulesFromNovel(savedNovelOutlines[0].id);
              }
            }}
          >
            <Database className="h-4 w-4" />
            加载小说大纲
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* 顶部导航栏 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleBackToDashboard}
            className="hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors button-3d"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold purple-gradient-text">大纲库</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'file' | 'entry')} className="mr-4">
            <TabsList>
              <TabsTrigger value="file">文件视图</TabsTrigger>
              <TabsTrigger value="entry">条目视图</TabsTrigger>
            </TabsList>
          </Tabs>
          
          {savedNovelOutlines.length > 0 && (
            <Select 
              onValueChange={(value) => loadRulesFromNovel(value)} 
              value={selectedNovelId || ''}
            >
              <SelectTrigger className="w-[180px] button-3d">
                <SelectValue placeholder="选择小说大纲" />
              </SelectTrigger>
              <SelectContent>
                {savedNovelOutlines.map((novel) => (
                  <SelectItem key={novel.id} value={novel.id}>
                    {novel.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          
          <Button 
            onClick={() => setIsImportDialogOpen(true)} 
            variant="outline"
            className="gap-2 button-3d"
          >
            <FileUp className="h-4 w-4" />
            导入规则
          </Button>
          
          <Button 
            onClick={() => setIsTagGenDialogOpen(true)}
            variant="outline"
            className="gap-2 button-3d"
          >
            <Wand2 className="h-4 w-4" />
            生成标签维度
          </Button>
          
          <Button 
            onClick={handleUploadClick} 
            variant="outline"
            className="gap-2 button-3d"
          >
            <Upload className="h-4 w-4" />
            上传规则
          </Button>
          
          <Input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".json"
            onChange={handleFileUpload}
          />
          
          {rules.length > 0 && (
            <>
              <Button 
                onClick={() => setExportDialogOpen(true)}
                variant="outline"
                className="gap-2 button-3d"
              >
                <Download className="h-4 w-4" />
                导出规则
              </Button>
              
              <Button 
                onClick={saveToLocal}
                variant="outline"
                className="gap-2 button-3d"
              >
                <Save className="h-4 w-4" />
                保存到本地
              </Button>
              
              {user && (
                <Button 
                  onClick={handleOpenSaveDialog}
                  variant="outline"
                  className="gap-2 button-3d"
                  disabled={saveLoading}
                >
                  {saveLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Database className="mr-2 h-4 w-4" />
                  )}
                  保存到小说
                </Button>
              )}
            </>
          )}
          
          <Button 
            onClick={openGenerateDialog}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all button-3d"
            disabled={rules.length === 0 || loading}
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            生成大纲
          </Button>
        </div>
      </div>
      
      {/* 内容区域 */}
      <div className="flex flex-1 gap-6">
        {/* 左侧大纲文件列表 */}
        <div className="w-64">
          <OutlineSidebar 
            files={localOutlines}
            selectedFileId={selectedFileId}
            onFileSelect={loadRulesFromLocalFile}
            onDelete={deleteLocalFile}
            onRename={renameLocalFile}
          />
        </div>
        
        {/* 右侧内容区域 */}
        <div className="flex-1">
          <Tabs value={viewMode} defaultValue="file" className="w-full">
            <TabsContent value="file" className="mt-0">
              <Card className="h-full card-3d">
                <CardHeader>
                  <CardTitle className="text-xl">大纲规则</CardTitle>
                  <CardDescription>
                    {fileName 
                      ? `当前文件: ${fileName} (${rules.length}条规则)` 
                      : selectedNovelId
                        ? `已加载小说大纲 (${rules.length}条规则)`
                        : selectedFileId
                          ? `已加载本地大纲 (${rules.length}条规则)`
                          : '请上传JSON格式的大纲规则文件或选择已保存的大纲'
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {rules.length > 0 ? (
                    <OutlineRulesTable rules={rules} />
                  ) : (
                    <NoRulesContent />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="entry" className="mt-0">
              {rules.length > 0 ? (
                <OutlineRuleTable 
                  rules={rules}
                  loading={loading}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  onEdit={handleEditRule}
                  onDelete={deleteRule}
                  onCreate={handleAddRule}
                  onGenerate={openGenerateDialog}
                />
              ) : (
                <Card className="h-full card-3d">
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-xl">大纲规则条目</CardTitle>
                      <Button 
                        onClick={handleAddRule}
                        variant="outline"
                        className="gap-2 button-3d"
                      >
                        <Plus className="h-4 w-4" />
                        添加规则
                      </Button>
                    </div>
                    <CardDescription>
                      管理单条大纲规则
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <NoRulesContent />
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 大纲规则表单 */}
      <OutlineRuleForm
        open={isRuleFormOpen}
        onOpenChange={setIsRuleFormOpen}
        editingRule={editingRule}
        onSuccess={handleRuleFormSuccess}
      />

      {/* 增强的大纲生成对话框 */}
      <EnhancedGenerationDialog
        isOpen={isRuleSelectOpen}
        isGenerating={isGenerating}
        rules={rules}
        selectedRules={selectedRules}
        generatedOutline={generatedOutline}
        onToggleRule={toggleRuleSelection}
        onGenerate={generateOutline}
        onClose={cancelRuleSelection}
        onSaveOutline={saveGeneratedOutline}
      />

      {/* 保存对话框 */}
      <SaveDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        novels={savedNovelOutlines}
        selectedNovelId={selectedNovelForSave}
        onSelect={setSelectedNovelForSave}
        onSaveToNovel={() => saveRulesToNovel(selectedNovelForSave)}
        onSaveToSettings={saveRulesToAiContext}
      />

      {/* 导出对话框 */}
      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        fileName={exportFileName}
        onFileNameChange={setExportFileName}
        onExport={exportRules}
      />
      
      {/* 导入对话框 */}
      <OutlineImportDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onImport={handleImportRules}
      />
      
      {/* 标签生成对话框 */}
      <TagGenerationDialog
        open={isTagGenDialogOpen}
        onOpenChange={setIsTagGenDialogOpen}
        onGenerate={handleGenerateTags}
        isGenerating={isTagsGenerating}
        generatedTags={generatedTags}
        onSave={handleSaveGeneratedTags}
      />
    </div>
  );
};

export default OutlineLibrary;
