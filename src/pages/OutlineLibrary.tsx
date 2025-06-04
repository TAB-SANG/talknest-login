
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Loader2, 
  Plus
} from 'lucide-react';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { useAuth } from '@/hooks/useAuth';
import { OutlineRule } from '@/types/outline';
import OutlineCardWithCloudSync from '@/components/outline/OutlineCardWithCloudSync';
import SimpleOutlineHeader from '@/components/outline/SimpleOutlineHeader';
import EnhancedGenerationDialog from '@/components/outline/EnhancedGenerationDialog';
import OutlineRuleForm from '@/components/outline/OutlineRuleForm';

const OutlineLibrary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const {
    rules,
    fileName,
    loading,
    localOutlines,
    cloudOutlines,
    generatedOutline,
    isGenerating,
    isGenerateDialogOpen,
    handleFileUpload,
    handleUploadClick,
    openGenerateDialog,
    generateOutline,
    saveGeneratedOutline,
    closeGenerateDialog,
    addRule,
    updateRule,
    deleteRule,
    fileInputRef,
    loadFromCloud
  } = useOutlineOperations();

  // 编辑规则的状态
  const [editingRule, setEditingRule] = useState<OutlineRule | null>(null);
  const [isRuleFormOpen, setIsRuleFormOpen] = useState(false);

  // 获取所有大纲文件（本地 + 云端）
  const allOutlines = [...localOutlines, ...cloudOutlines];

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

  const handleLogin = () => {
    navigate('/login');
  };

  const handleDeleteRule = (ruleId: string) => {
    deleteRule(ruleId);
  };

  // 如果没有文件，显示空状态提示
  const NoOutlinesContent = () => (
    <div className="flex flex-col items-center justify-center h-[400px] text-center p-6">
      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
        <FileText className="h-8 w-8 text-purple-500" />
      </div>
      <h3 className="text-xl font-semibold mb-2 text-purple-600">没有大纲文件</h3>
      <p className="text-muted-foreground max-w-md mb-6">
        上传JSON格式的大纲规则文件，或创建新的大纲规则
      </p>
      <div className="flex gap-4">
        <Button 
          onClick={handleUploadClick}
          variant="outline" 
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          上传规则文件
        </Button>
        <Button 
          onClick={handleAddRule}
          variant="default" 
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          创建规则
        </Button>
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
            onClick={() => navigate('/dashboard')}
            className="hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-purple-600">大纲库</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button 
            onClick={handleUploadClick} 
            variant="outline"
            className="gap-2"
          >
            <Upload className="h-4 w-4" />
            上传规则
          </Button>
          
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".json"
            onChange={handleFileUpload}
          />
          
          <Button 
            onClick={openGenerateDialog}
            className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-md hover:shadow-lg transition-all"
            disabled={loading}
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
      
      {/* 头部导航 */}
      <SimpleOutlineHeader 
        title="大纲库"
        isLoading={loading}
        isUserLoggedIn={!!user}
        onLoadFromCloud={loadFromCloud}
        onLogin={handleLogin}
      />

      {/* 内容区域 */}
      <div className="flex-1 mt-6">
        {allOutlines.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allOutlines.map((outline) => (
              <OutlineCardWithCloudSync
                key={outline.id}
                outline={outline}
                onEdit={() => outline.rules && outline.rules.length > 0 && handleEditRule(outline.rules[0])}
                onDelete={() => outline.rules && outline.rules.length > 0 && handleDeleteRule(outline.rules[0].id)}
                onView={() => console.log('查看大纲:', outline.name)}
              />
            ))}
          </div>
        ) : (
          <Card className="h-full">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">大纲文件</CardTitle>
                <Button 
                  onClick={handleAddRule}
                  variant="outline"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  添加规则
                </Button>
              </div>
              <CardDescription>
                管理大纲规则和生成的大纲文件
              </CardDescription>
            </CardHeader>
            <CardContent>
              <NoOutlinesContent />
            </CardContent>
          </Card>
        )}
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
        isOpen={isGenerateDialogOpen}
        isGenerating={isGenerating}
        generatedOutline={generatedOutline}
        onGenerate={generateOutline}
        onClose={closeGenerateDialog}
        onSaveOutline={saveGeneratedOutline}
      />
    </div>
  );
};

export default OutlineLibrary;
