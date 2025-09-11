import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookmarkMinus, Plus, Sparkles, Settings, FileText, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineRuleForm from '@/components/outline/OutlineRuleForm';
import UniversalGenerationDialog from '@/components/common/UniversalGenerationDialog';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import OutlineImportDialog from '@/components/outline/OutlineImportDialog';
import { OutlineRule } from '@/types/outline';
import { ScrollArea } from '@/components/ui/scroll-area';

const SummaryLibrary = () => {
  const { user } = useAuth();
  const [editingRule, setEditingRule] = useState<OutlineRule | null>(null);
  const [ruleFormOpen, setRuleFormOpen] = useState(false);
  const [showFilesPanel, setShowFilesPanel] = useState(true);
  const [showSummariesPanel, setShowSummariesPanel] = useState(true);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  const {
    // 文件管理
    localOutlines,
    fileName,
    selectedFileId,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    loadRulesFromLocalFile,
    
    // 导入功能
    importRules,
    saveUploadedRulesFile,
    
    // 生成相关
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    saveGeneratedOutline,
    
    // 其他
    loading
  } = useOutlineOperations();

  // 生成摘要处理
  const handleGenerateOutline = () => {
    openGenerateDialog();
  };

  // 保存生成的摘要
  const handleSaveOutline = async (title: string, content: string) => {
    return await saveGeneratedOutline(title, content);
  };

  // 处理文件导入
  const handleImportRules = (rules: OutlineRule[], fileName: string) => {
    const success = saveUploadedRulesFile(fileName, rules);
    if (success) {
      console.log('导入成功:', fileName, rules.length);
    }
  };

  // 处理文件上传
  const handleFileUpload = async (title: string, content: string): Promise<boolean> => {
    return await saveGeneratedOutline(title, content);
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg text-white">
              <BookmarkMinus className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">摘要库</h1>
              <p className="text-muted-foreground">管理摘要文件，AI生成摘要，存储摘要内容</p>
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
            onClick={() => setShowSummariesPanel(!showSummariesPanel)}
            className="gap-2"
          >
            {showSummariesPanel ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {showSummariesPanel ? '隐藏' : '显示'}摘要面板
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
            size="sm" 
            onClick={handleGenerateOutline}
            disabled={isGenerating}
            className="gap-2 ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            {isGenerating ? '生成中...' : 'AI生成摘要'}
          </Button>
        </div>

        {/* 二栏布局 */}
        <div className="flex gap-6 h-[calc(100vh-250px)]">
          {/* 左栏：摘要文件管理 */}
          {showSummariesPanel && (
            <div className={`${showFilesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      摘要文件库
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setImportDialogOpen(true)}
                        className="gap-1"
                      >
                        <Upload className="w-4 h-4" />
                        导入文件
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-3">
                  <ScrollArea className="h-[calc(100vh-350px)]">
                    {localOutlines.length === 0 ? (
                      <div className="text-center py-8 space-y-4">
                        <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                          <FileText className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-medium mb-2">暂无摘要文件</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            导入或生成摘要文件来丰富你的摘要库
                          </p>
                          <div className="flex gap-2 justify-center">
                            <Button 
                              onClick={() => setImportDialogOpen(true)}
                              variant="outline"
                              className="gap-2"
                            >
                              <Upload className="w-4 h-4" />
                              导入文件
                            </Button>
                            <Button 
                              onClick={handleGenerateOutline}
                              className="gap-2"
                            >
                              <Sparkles className="w-4 h-4" />
                              AI生成
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {localOutlines.map((file) => (
                          <div
                            key={file.id}
                            className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => loadRulesFromLocalFile(file.id)}
                          >
                            <div className="font-medium text-sm mb-1">
                              {file.name}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {file.createdAt ? new Date(file.createdAt).toLocaleDateString('zh-CN') : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* 右栏：文件库 */}
          {showFilesPanel && (
            <div className={`${showSummariesPanel ? 'w-1/2' : 'w-full'} transition-all duration-300`}>
              <OutlineSidebar
                files={localOutlines}
                selectedFileId={selectedFileId}
                onFileSelect={loadRulesFromLocalFile}
                onDeleteLocal={deleteLocalFile}
                onDeleteCloud={deleteCloudFile}
                onRename={renameLocalFile}
                onFileUpload={handleFileUpload}
              />
            </div>
          )}

          {/* 当两个面板都隐藏时的提示 */}
          {!showSummariesPanel && !showFilesPanel && (
            <div className="w-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                  <BookmarkMinus className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-medium mb-2">请选择要显示的面板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    使用上方按钮显示摘要面板或文件面板
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI生成对话框 */}
        <UniversalGenerationDialog
          isOpen={isGenerateDialogOpen}
          isGenerating={isGenerating}
          generatedContent={generatedOutline}
          onGenerate={generateOutline}
          onClose={closeGenerateDialog}
          onSaveContent={handleSaveOutline}
          libraryType="summary"
          availableContextTypes={['novel', 'outline', 'detailed', 'chapter', 'material', 'summary', 'imitation']}
        />

        {/* 文件导入对话框 */}
        <OutlineImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          onImport={handleImportRules}
        />
      </div>
    </V2Layout>
  );
};

export default SummaryLibrary;