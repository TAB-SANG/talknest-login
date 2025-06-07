
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { toast } from 'sonner';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineImportDialog from '@/components/outline/OutlineImportDialog';
import ExportDialog from '@/components/outline/ExportDialog';
import OutlineCloudSyncDropdown from '@/components/outline/OutlineCloudSyncDropdown';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import ErrorBoundary from '@/components/ErrorBoundary';
import EnhancedGenerationDialog from '@/components/outline/EnhancedGenerationDialog';
import { uid } from '@/utils/uid';
import { OutlineFileService } from '@/services/OutlineFileService';

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
    rules,
    fileName,
    loading,
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedRules,
    isGenerating,
    isGenerateDialogOpen,
    exportDialogOpen,
    exportFileName,
    generatedOutline,
    currentPage,
    totalPages,
    isImportDialogOpen,
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    rulesFiles,
    getAllOutlines,
    setExportDialogOpen,
    setExportFileName,
    setIsImportDialogOpen,
    loadLocalOutlines,
    loadCloudOutlines,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    exportRules,
    openGenerateDialog,
    toggleRuleSelection,
    generateOutline,
    saveGeneratedOutline,
    closeGenerateDialog,
    handlePageChange,
    addRule,
    updateRule,
    deleteRule,
    importRules,
    uploadToCloud,
    loadFromCloud,
    uploadCurrentRules,
    autoSync,
    loadRulesFiles,
    saveCurrentRulesAsFile,
    loadRulesFromFile,
    saveUploadedRulesFile,
    deleteRulesFile,
    renameRulesFile
  } = useOutlineOperations();

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      console.log('检测到云端文件加载请求:', state);
      handleCloudFileLoad(state);
      
      // 清除location state以避免重复加载
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile, loadAction, rules: cloudRules, fileName: cloudFileName, outlineContent } = state;
      
      console.log('处理云端文件加载:', cloudFile.name, '动作:', loadAction);
      console.log('文件内容:', cloudFile.content);
      
      if (loadAction === 'loadCloudRules' && cloudRules) {
        // 加载规则文件
        console.log('加载云端规则:', cloudRules.length, '条规则');
        console.log('规则详情:', cloudRules);
        
        // 将规则保存为本地文件
        const savedFile = OutlineFileService.saveFile(cloudFileName || cloudFile.name, cloudRules);
        if (savedFile) {
          // 重新加载本地文件列表
          await loadLocalOutlines();
          
          // 加载刚保存的文件
          const success = loadRulesFromLocalFile(savedFile.id);
          if (success) {
            toast.success(`云端规则文件 "${cloudFile.name}" 已成功加载到本地`);
          } else {
            toast.error('加载规则文件失败');
          }
        } else {
          toast.error('保存规则文件失败');
        }
      } else if (loadAction === 'loadCloudOutline' && outlineContent) {
        // 加载生成的大纲
        console.log('加载云端生成的大纲，内容长度:', outlineContent.length);
        
        // 将大纲保存为本地文件
        const savedFile = OutlineFileService.saveGeneratedOutlineText(cloudFileName || cloudFile.name, outlineContent);
        if (savedFile) {
          // 重新加载本地文件列表
          await loadLocalOutlines();
          toast.success(`云端大纲文件 "${cloudFile.name}" 已成功加载到本地`);
        } else {
          toast.error('保存大纲文件失败');
        }
      } else {
        // 默认处理
        console.log('使用默认处理方式加载云端文件');
        
        // 尝试从content中提取数据
        const content = cloudFile.content;
        if (content.rules && Array.isArray(content.rules)) {
          // 包含规则的文件
          const savedFile = OutlineFileService.saveFile(content.fileName || cloudFile.name, content.rules);
          if (savedFile) {
            await loadLocalOutlines();
            loadRulesFromLocalFile(savedFile.id);
            toast.success(`云端文件 "${cloudFile.name}" 已成功加载`);
          } else {
            toast.error('保存文件失败');
          }
        } else if (content.outline) {
          // 包含大纲内容的文件
          const savedFile = OutlineFileService.saveGeneratedOutlineText(content.fileName || cloudFile.name, content.outline);
          if (savedFile) {
            await loadLocalOutlines();
            toast.success(`云端大纲 "${cloudFile.name}" 已成功加载`);
          } else {
            toast.error('保存大纲失败');
          }
        } else {
          console.warn('云端文件内容格式不正确:', content);
          toast.error('云端文件格式不正确');
        }
      }
    } catch (error) {
      console.error('处理云端文件加载失败:', error);
      toast.error('加载云端文件失败');
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLoadFromCloud = async () => {
    if (!user) {
      toast.error('请先登录');
      return;
    }

    try {
      setIsLoading(true);
      await loadLocalOutlines();
      await loadFromCloud();
      toast.success('从云端加载成功');
    } catch (error) {
      console.error('从云端加载失败:', error);
      toast.error('从云端加载失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddRule = () => {
    try {
      const newRule = {
        id: uid(),
        rule_name: '新规则',
        parameters: ['默认参数'],
        explanation: '请编辑规则说明',
        purpose: '请设置用处',
        content: '请设置内容',
        chapter_cycle: '请设置章节周期',
        placement: '请设置放置位置',
        reader_attraction: '请设置如何吸引读者',
        novel_types: '请设置适用小说类别'
      };
      addRule(newRule);
    } catch (error) {
      console.error('添加规则失败:', error);
      toast.error('添加规则失败');
    }
  };

  const handleImportClick = () => {
    setIsImportDialogOpen(true);
  };

  // 生成大纲的处理函数
  const handleGenerateOutline = async (prompt: string) => {
    console.log('开始生成大纲，提示词:', prompt);
    await generateOutline(prompt);
  };

  // 保存大纲的处理函数
  const handleSaveOutline = async (title: string, content: string) => {
    console.log('保存大纲:', title, '内容长度:', content.length);
    const success = await saveGeneratedOutline(title, content);
    if (success) {
      // 重新加载文件列表以显示新保存的大纲
      await loadLocalOutlines();
      closeGenerateDialog();
      toast.success('大纲已保存');
    }
    return success;
  };

  const allOutlines = getAllOutlines();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <div className="max-w-screen-xl mx-auto pt-4 px-4">
          <Button 
            variant="ghost" 
            className="flex items-center gap-1 mb-2" 
            onClick={handleBackToDashboard}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>返回仪表盘</span>
          </Button>
        </div>
        
        <div className="max-w-screen-xl mx-auto p-4">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">大纲规则库</h1>
            <div className="flex items-center gap-2">
              {!user ? (
                <Button onClick={handleLogin}>
                  登录以使用云端功能
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    欢迎, {user.email}
                  </span>
                  <Button 
                    variant="outline" 
                    onClick={handleLoadFromCloud}
                    disabled={isLoading}
                  >
                    {isLoading ? '加载中...' : '从云端加载'}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {user && (
            <div className="mb-6">
              <OutlineCloudSyncDropdown 
                outlineFiles={allOutlines}
                rules={rules}
                onUploadSuccess={() => {
                  console.log('大纲上传成功');
                  loadFromCloud();
                }}
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <OutlineSidebar
                files={allOutlines}
                selectedFileId={selectedFileId}
                onFileSelect={loadRulesFromLocalFile}
                onDeleteLocal={deleteLocalFile}
                onDeleteCloud={deleteCloudFile}
                onRename={renameLocalFile}
                onUpdate={() => {
                  loadLocalOutlines();
                  loadFromCloud();
                }}
              />
            </div>

            <div className="lg:col-span-3">
              <OutlineRuleTable
                rules={rules}
                fileName={fileName}
                currentPage={currentPage}
                totalPages={totalPages}
                loading={loading}
                onRuleAdd={handleAddRule}
                onRuleUpdate={updateRule}
                onRuleDelete={deleteRule}
                onPageChange={handlePageChange}
                onImport={handleImportClick}
                onExport={() => setExportDialogOpen(true)}
                onGenerate={openGenerateDialog}
              />
            </div>
          </div>
        </div>

        {/* 使用增强版的生成对话框 */}
        <EnhancedGenerationDialog
          isOpen={isGenerateDialogOpen}
          isGenerating={isGenerating}
          generatedOutline={generatedOutline}
          onGenerate={handleGenerateOutline}
          onClose={closeGenerateDialog}
          onSaveOutline={handleSaveOutline}
        />

        <OutlineImportDialog
          open={isImportDialogOpen}
          onOpenChange={setIsImportDialogOpen}
          onImport={importRules}
        />

        <ExportDialog
          open={exportDialogOpen}
          onOpenChange={setExportDialogOpen}
          fileName={exportFileName}
          onFileNameChange={setExportFileName}
          onExport={exportRules}
        />
      </div>
    </ErrorBoundary>
  );
};

export default OutlineLibrary;
