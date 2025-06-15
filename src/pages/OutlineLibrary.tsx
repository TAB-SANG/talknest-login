import React from 'react';
import { useState, useEffect } from 'react';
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
import { useIsMobile } from '@/hooks/use-mobile';
import OutlineSidebarSheetButton from '@/components/outline/OutlineSidebarSheetButton';

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const isMobile = useIsMobile();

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
      console.log('文件内容结构:', Object.keys(cloudFile.content));
      console.log('文件完整内容:', cloudFile.content);
      
      // 检查文件内容结构，确定如何处理
      const content = cloudFile.content;
      
      if (loadAction === 'loadCloudRules' && cloudRules) {
        // 直接传递的规则数据
        console.log('加载云端规则:', cloudRules.length, '条规则');
        const savedFile = OutlineFileService.saveFile(cloudFileName || cloudFile.name, cloudRules);
        if (savedFile) {
          await loadLocalOutlines();
          const success = loadRulesFromLocalFile(savedFile.id);
          if (success) {
            toast.success(`云端规则文件 "${cloudFile.name}" 已成功加载到本地`);
          }
        }
      } else if (loadAction === 'loadCloudOutline' && outlineContent) {
        // 直接传递的大纲内容
        console.log('加载云端生成的大纲，内容长度:', outlineContent.length);
        const savedFile = OutlineFileService.saveGeneratedOutlineText(cloudFileName || cloudFile.name, outlineContent);
        if (savedFile) {
          await loadLocalOutlines();
          toast.success(`云端大纲文件 "${cloudFile.name}" 已成功加载到本地`);
        }
      } else {
        // 处理不同的文件结构
        if (content.rules && Array.isArray(content.rules)) {
          // 标准规则文件格式
          console.log('检测到标准规则文件格式');
          const savedFile = OutlineFileService.saveFile(content.fileName || cloudFile.name, content.rules);
          if (savedFile) {
            await loadLocalOutlines();
            loadRulesFromLocalFile(savedFile.id);
            toast.success(`云端文件 "${cloudFile.name}" 已成功加载`);
          }
        } else if (content.outline) {
          // 包含生成大纲的文件
          console.log('检测到生成大纲文件格式');
          const savedFile = OutlineFileService.saveGeneratedOutlineText(content.fileName || cloudFile.name, content.outline);
          if (savedFile) {
            await loadLocalOutlines();
            toast.success(`云端大纲 "${cloudFile.name}" 已成功加载`);
          }
        } else if (content.outlines && typeof content.outlines === 'object') {
          // 处理"选中的大纲"格式 - 包含多个大纲
          console.log('检测到多大纲选集格式，包含大纲数量:', Object.keys(content.outlines).length);
          
          let successCount = 0;
          for (const [outlineId, outlineData] of Object.entries(content.outlines)) {
            try {
              const data = outlineData as any;
              
              if (data.rules && Array.isArray(data.rules) && data.rules.length > 0) {
                // 保存规则文件
                const savedFile = OutlineFileService.saveFile(
                  data.fileName || `规则-${outlineId.substring(0, 8)}`, 
                  data.rules
                );
                if (savedFile) successCount++;
              } else if (data.generatedOutline) {
                // 保存生成的大纲
                const savedFile = OutlineFileService.saveGeneratedOutlineText(
                  data.fileName || `生成大纲-${outlineId.substring(0, 8)}`, 
                  data.generatedOutline
                );
                if (savedFile) successCount++;
              }
            } catch (error) {
              console.error('处理单个大纲失败:', error);
            }
          }
          
          if (successCount > 0) {
            await loadLocalOutlines();
            toast.success(`成功加载 ${successCount} 个大纲文件`);
          } else {
            toast.error('没有找到有效的大纲内容');
          }
        } else if (content.summary && content.selectedCount) {
          // 处理其他选集格式，但没有有效的大纲数据
          console.log('检测到选集格式但没有有效大纲数据');
          toast.warning('该文件没有包含有效的大纲内容');
        } else {
          console.warn('未识别的云端文件格式:', content);
          toast.error('云端文件格式不正确或不支持');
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
            {/* 左侧侧边栏：手机隐藏，桌面显示 */}
            <div className={`lg:col-span-1 hidden md:block`}>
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

            {/* 右侧主内容区 */}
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
          {/* 移动端悬浮按钮 (Sheet) */}
          {isMobile && (
            <OutlineSidebarSheetButton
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
          )}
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
