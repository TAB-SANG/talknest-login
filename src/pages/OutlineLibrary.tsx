
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { toast } from 'sonner';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineGenerationDialog from '@/components/outline/OutlineGenerationDialog';
import OutlineImportDialog from '@/components/outline/OutlineImportDialog';
import ExportDialog from '@/components/outline/ExportDialog';
import OutlineCloudSyncDropdown from '@/components/outline/OutlineCloudSyncDropdown';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import ErrorBoundary from '@/components/ErrorBoundary';

const OutlineLibrary = () => {
  const navigate = useNavigate();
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
    fileInputRef,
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
    handleFileUpload,
    handleUploadClick,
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
                selectedRules={selectedRules}
                fileName={fileName}
                currentPage={currentPage}
                totalPages={totalPages}
                loading={loading}
                isCloudLoading={isCloudLoading}
                isSyncing={isSyncing}
                isLoggedIn={isLoggedIn}
                savedNovelOutlines={savedNovelOutlines}
                onRuleAdd={addRule}
                onRuleUpdate={updateRule}
                onRuleDelete={deleteRule}
                onRuleToggle={toggleRuleSelection}
                onPageChange={handlePageChange}
                onImport={handleUploadClick}
                onExport={() => setExportDialogOpen(true)}
                onGenerate={openGenerateDialog}
                onLoadFromNovel={loadRulesFromNovel}
                onUploadToCloud={uploadCurrentRules}
                onAutoSync={autoSync}
                onSaveAsFile={saveCurrentRulesAsFile}
                onLoadFromFile={loadRulesFromFile}
                rulesFiles={rulesFiles}
              />
            </div>
          </div>
        </div>

        {/* 对话框组件 */}
        <OutlineGenerationDialog
          isOpen={isGenerateDialogOpen}
          onOpenChange={closeGenerateDialog}
          selectedRules={selectedRules}
          isGenerating={isGenerating}
          generatedOutline={generatedOutline}
          onGenerate={generateOutline}
          onSave={saveGeneratedOutline}
        />

        <OutlineImportDialog
          isOpen={isImportDialogOpen}
          onOpenChange={setIsImportDialogOpen}
          onImport={importRules}
          fileInputRef={fileInputRef}
          onFileUpload={handleFileUpload}
        />

        <ExportDialog
          isOpen={exportDialogOpen}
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
