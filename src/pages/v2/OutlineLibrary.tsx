import React, { useState } from 'react';
import { V2Layout } from '@/components/v2/layout/V2Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Sparkles, Settings, Library } from 'lucide-react';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineRuleForm from '@/components/outline/OutlineRuleForm';
import EnhancedGenerationDialog from '@/components/outline/EnhancedGenerationDialog';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import { OutlineRule } from '@/types/outline';
import { ScrollArea } from '@/components/ui/scroll-area';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const [editingRule, setEditingRule] = useState<OutlineRule | null>(null);
  const [ruleFormOpen, setRuleFormOpen] = useState(false);

  const {
    // 规则管理
    rules,
    selectedRules,
    currentPage,
    totalPages,
    addRule,
    updateRule,
    deleteRule,
    handlePageChange,
    
    // 文件管理
    localOutlines,
    fileName,
    selectedFileId,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    loadRulesFromLocalFile,
    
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

  // 添加规则处理
  const handleAddRule = () => {
    setEditingRule(null);
    setRuleFormOpen(true);
  };

  // 编辑规则处理  
  const handleEditRule = (rule: OutlineRule) => {
    setEditingRule(rule);
    setRuleFormOpen(true);
  };

  // 规则表单保存成功
  const handleRuleFormSuccess = (rule: OutlineRule) => {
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
    if (rules.length === 0) {
      return;
    }
    openGenerateDialog();
  };

  // 保存生成的大纲
  const handleSaveOutline = async (title: string, content: string) => {
    return await saveGeneratedOutline(title, content);
  };

  return (
    <V2Layout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg text-white">
              <Library className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">大纲库</h1>
              <p className="text-muted-foreground">管理大纲规则，AI生成大纲，存储大纲文件</p>
            </div>
          </div>
          {user && (
            <div className="text-sm text-muted-foreground">
              用户: {user.email}
            </div>
          )}
        </div>

        {/* 三栏布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* 左栏：大纲规则管理 */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    大纲规则
                  </div>
                  <Button 
                    size="sm" 
                    onClick={handleAddRule}
                    className="gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    添加
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-3">
                <ScrollArea className="h-[calc(100vh-300px)]">
                  {rules.length === 0 ? (
                    <div className="text-center py-8 space-y-4">
                      <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                        <Settings className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">暂无大纲规则</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          添加规则来定义大纲生成的参数和要求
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
                    <div className="space-y-2">
                      {rules.map((rule) => (
                        <div
                          key={rule.id}
                          className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleEditRule(rule)}
                        >
                          <div className="font-medium text-sm mb-1">
                            {rule.rule_name}
                          </div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {rule.parameters.map((param, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-primary/10 text-primary text-xs rounded"
                              >
                                {param}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {rule.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* 中栏：AI生成大纲 */}
          <div className="lg:col-span-1">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    AI生成大纲
                  </div>
                  <Button 
                    size="sm" 
                    onClick={handleGenerateOutline}
                    disabled={rules.length === 0 || isGenerating}
                    className="gap-1"
                  >
                    <Sparkles className="w-4 h-4" />
                    生成
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="px-3">
                <div className="h-[calc(100vh-300px)] flex items-center justify-center">
                  {rules.length === 0 ? (
                    <div className="text-center space-y-4">
                      <div className="p-4 bg-muted rounded-full w-fit mx-auto">
                        <Sparkles className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">需要先添加规则</h3>
                        <p className="text-sm text-muted-foreground">
                          请先在左侧添加大纲规则，然后使用AI生成大纲
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="p-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full w-fit mx-auto text-white">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">准备生成大纲</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          已有 {rules.length} 条规则，点击生成按钮开始
                        </p>
                        <Button 
                          onClick={handleGenerateOutline}
                          disabled={isGenerating}
                          className="gap-2"
                        >
                          <Sparkles className="w-4 h-4" />
                          {isGenerating ? '生成中...' : '开始生成'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右栏：大纲文件库 */}
          <div className="lg:col-span-1">
            <OutlineSidebar
              files={localOutlines}
              selectedFileId={selectedFileId}
              onFileSelect={loadRulesFromLocalFile}
              onDeleteLocal={deleteLocalFile}
              onDeleteCloud={deleteCloudFile}
              onRename={renameLocalFile}
            />
          </div>
        </div>

        {/* 规则编辑对话框 */}
        <OutlineRuleForm
          open={ruleFormOpen}
          onOpenChange={setRuleFormOpen}
          editingRule={editingRule}
          onSuccess={handleRuleFormSuccess}
        />

        {/* AI生成对话框 */}
        <EnhancedGenerationDialog
          isOpen={isGenerateDialogOpen}
          isGenerating={isGenerating}
          generatedOutline={generatedOutline}
          onGenerate={generateOutline}
          onClose={closeGenerateDialog}
          onSaveOutline={handleSaveOutline}
        />
      </div>
    </V2Layout>
  );
};

export default OutlineLibrary;