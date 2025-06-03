
import { useOutlineRules } from './outline/useOutlineRules';
import { useOutlineFiles } from './outline/useOutlineFiles';
import { useOutlineImport } from './outline/useOutlineImport';
import { useOutlineGeneration } from './outline/useOutlineGeneration';
import { useRulesFiles } from './outline/useRulesFiles';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';

export const useOutlineOperations = () => {
  const { user } = useAuth();
  
  const {
    rules,
    setRules,
    selectedRules,
    setSelectedRules,
    currentPage,
    totalPages,
    addRule,
    updateRule,
    deleteRule,
    toggleRuleSelection,
    clearSelectedRules,
    handlePageChange
  } = useOutlineRules();

  const {
    fileName,
    setFileName,
    loading,
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    exportDialogOpen,
    setExportDialogOpen,
    exportFileName,
    setExportFileName,
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    getAllOutlines,
    loadLocalOutlines,
    loadCloudOutlines,
    loadSavedNovelOutlines,
    loadRulesFromLocalFile,
    loadRulesFromCloudFile,
    loadRulesFromNovel,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    exportRules,
    saveGeneratedOutline,
    uploadToCloud,
    uploadCurrentRules,
    autoSyncToCloud
  } = useOutlineFiles();

  // 规则文件管理
  const {
    rulesFiles,
    selectedRulesFileId,
    currentFileName,
    loadRulesFiles,
    saveCurrentRulesAsFile,
    loadRulesFromFile,
    saveUploadedRulesFile,
    deleteRulesFile,
    renameRulesFile
  } = useRulesFiles();

  const {
    fileInputRef,
    isImportDialogOpen,
    setIsImportDialogOpen,
    handleFileUpload,
    importRules,
    handleUploadClick
  } = useOutlineImport(setRules, saveUploadedRulesFile);

  const {
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    openGenerateDialog,
    generateOutline,
    closeGenerateDialog,
    setIsGenerateDialogOpen,
    setGeneratedOutline
  } = useOutlineGeneration();

  // 如果用户已登录，加载关联小说大纲
  useEffect(() => {
    if (user) {
      loadSavedNovelOutlines(user?.id);
    }
  }, [user]);

  // 智能文件选择（支持本地和云端）
  const handleFileSelect = (id: string) => {
    // 先尝试从本地加载
    const localSuccess = loadRulesFromLocalFile(id, setRules);
    if (!localSuccess) {
      // 如果本地没有，尝试从云端加载
      const cloudSuccess = loadRulesFromCloudFile(id, setRules);
      return cloudSuccess;
    }
    return localSuccess;
  };

  // 包装加载小说规则的函数
  const handleLoadRulesFromNovel = async (novelId: string) => {
    return loadRulesFromNovel(novelId, setRules, user?.id);
  };

  // 包装保存生成的大纲的函数
  const handleSaveGeneratedOutline = async (title: string, content: string) => {
    const success = await saveGeneratedOutline(title, content);
    if (success) {
      setIsGenerateDialogOpen(false);
    }
    return success;
  };

  // 包装导出规则的函数
  const handleExportRules = () => {
    exportRules(rules);
  };

  // 云端操作包装函数
  const handleUploadToCloud = async (fileId?: string): Promise<void> => {
    const allFiles = getAllOutlines();
    const targetFile = fileId 
      ? allFiles.find(f => f.id === fileId) 
      : allFiles.find(f => f.id === selectedFileId);
    
    if (targetFile && !targetFile.isCloudFile) {
      await uploadToCloud(targetFile);
      await loadCloudOutlines(); // 刷新云端文件列表
    }
  };

  const handleLoadFromCloud = async (): Promise<void> => {
    await loadCloudOutlines();
  };

  // 自动同步的包装函数
  const handleAutoSync = async (): Promise<void> => {
    await autoSyncToCloud();
  };

  // 包装规则文件加载函数
  const handleLoadRulesFromFile = (fileId: string) => {
    return loadRulesFromFile(fileId, setRules);
  };

  return {
    rules,
    fileName: currentFileName || fileName,
    loading,
    localOutlines,
    cloudOutlines,
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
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
    // 规则文件相关
    rulesFiles,
    selectedRulesFileId,
    currentFileName,
    getAllOutlines,
    setExportDialogOpen,
    setExportFileName,
    setIsImportDialogOpen,
    loadLocalOutlines,
    loadCloudOutlines,
    loadRulesFromLocalFile: handleFileSelect,
    loadRulesFromNovel: handleLoadRulesFromNovel,
    handleFileUpload,
    handleUploadClick,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    exportRules: handleExportRules,
    openGenerateDialog,
    toggleRuleSelection,
    generateOutline,
    saveGeneratedOutline: handleSaveGeneratedOutline,
    closeGenerateDialog,
    handlePageChange,
    addRule,
    updateRule,
    deleteRule,
    importRules,
    uploadToCloud: handleUploadToCloud,
    loadFromCloud: handleLoadFromCloud,
    uploadCurrentRules,
    autoSync: handleAutoSync,
    // 规则文件管理函数
    loadRulesFiles,
    saveCurrentRulesAsFile,
    loadRulesFromFile: handleLoadRulesFromFile,
    saveUploadedRulesFile,
    deleteRulesFile,
    renameRulesFile
  };
};
