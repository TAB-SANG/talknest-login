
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
    if (user?.id) {
      loadSavedNovelOutlines(user.id);
    }
  }, [user?.id, loadSavedNovelOutlines]);

  // 智能文件选择（支持本地和云端）
  const handleFileSelect = (id: string) => {
    try {
      // 先尝试从本地加载
      const localSuccess = loadRulesFromLocalFile(id, setRules);
      if (!localSuccess) {
        // 如果本地没有，尝试从云端加载
        const cloudSuccess = loadRulesFromCloudFile(id, setRules);
        return cloudSuccess;
      }
      return localSuccess;
    } catch (error) {
      console.error('加载文件失败:', error);
      return false;
    }
  };

  // 设置选中文件ID的函数
  const setSelectedFileId = (id: string) => {
    // 这里可以添加设置逻辑，目前简化处理
    console.log('设置选中文件ID:', id);
  };

  // 设置选中规则文件ID的函数
  const setSelectedRulesFileId = (id: string) => {
    // 这里可以添加设置逻辑，目前简化处理
    console.log('设置选中规则文件ID:', id);
  };

  // 加载文件的函数
  const loadFiles = () => {
    loadLocalOutlines();
    loadRulesFiles();
  };

  // 包装加载小说规则的函数
  const handleLoadRulesFromNovel = async (novelId: string) => {
    try {
      return await loadRulesFromNovel(novelId, setRules, user?.id);
    } catch (error) {
      console.error('从小说加载规则失败:', error);
      return false;
    }
  };

  // 包装保存生成的大纲的函数
  const handleSaveGeneratedOutline = async (title: string, content: string) => {
    try {
      const success = await saveGeneratedOutline(title, content);
      if (success) {
        setIsGenerateDialogOpen(false);
      }
      return success;
    } catch (error) {
      console.error('保存大纲失败:', error);
      return false;
    }
  };

  // 包装导出规则的函数
  const handleExportRules = () => {
    try {
      exportRules(rules);
    } catch (error) {
      console.error('导出规则失败:', error);
    }
  };

  // 云端操作包装函数
  const handleUploadToCloud = async (fileId?: string): Promise<void> => {
    try {
      const allFiles = getAllOutlines();
      const targetFile = fileId 
        ? allFiles.find(f => f.id === fileId) 
        : allFiles.find(f => f.id === selectedFileId);
      
      if (targetFile && !targetFile.isCloudFile) {
        await uploadToCloud(targetFile);
        await loadCloudOutlines(); // 刷新云端文件列表
      }
    } catch (error) {
      console.error('上传到云端失败:', error);
    }
  };

  const handleLoadFromCloud = async (): Promise<void> => {
    try {
      await loadCloudOutlines();
    } catch (error) {
      console.error('从云端加载失败:', error);
    }
  };

  // 自动同步的包装函数
  const handleAutoSync = async (): Promise<void> => {
    try {
      await autoSyncToCloud();
    } catch (error) {
      console.error('自动同步失败:', error);
    }
  };

  // 包装规则文件加载函数
  const handleLoadRulesFromFile = (fileId: string) => {
    try {
      return loadRulesFromFile(fileId, setRules);
    } catch (error) {
      console.error('从规则文件加载失败:', error);
      return false;
    }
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
    // 新增的返回属性
    outlineFiles: localOutlines,
    setSelectedFileId,
    setSelectedRulesFileId,
    loadFiles,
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
