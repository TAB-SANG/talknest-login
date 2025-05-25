
import { useOutlineRules } from './outline/useOutlineRules';
import { useOutlineFiles } from './outline/useOutlineFiles';
import { useOutlineImport } from './outline/useOutlineImport';
import { useOutlineGeneration } from './outline/useOutlineGeneration';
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
    savedNovelOutlines,
    selectedFileId,
    selectedNovelId,
    exportDialogOpen,
    setExportDialogOpen,
    exportFileName,
    setExportFileName,
    loadLocalOutlines,
    loadSavedNovelOutlines,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    deleteLocalFile,
    renameLocalFile,
    exportRules,
    saveGeneratedOutline
  } = useOutlineFiles();

  const {
    fileInputRef,
    isImportDialogOpen,
    setIsImportDialogOpen,
    handleFileUpload,
    importRules,
    handleUploadClick
  } = useOutlineImport(setRules);

  // 使用重构后的不需要规则的大纲生成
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

  // 包装一下从本地文件加载规则的函数
  const handleLoadRulesFromLocalFile = (id: string) => {
    return loadRulesFromLocalFile(id, setRules);
  };

  // 包装一下从小说加载规则的函数
  const handleLoadRulesFromNovel = async (novelId: string) => {
    return loadRulesFromNovel(novelId, setRules, user?.id);
  };

  // 包装一下保存生成的大纲的函数
  const handleSaveGeneratedOutline = async (title: string, content: string) => {
    const success = await saveGeneratedOutline(title, content);
    if (success) {
      setIsGenerateDialogOpen(false);
    }
    return success;
  };

  // 包装一下导出规则的函数
  const handleExportRules = () => {
    exportRules(rules);
  };

  return {
    rules,
    fileName,
    loading,
    localOutlines,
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
    setExportDialogOpen,
    setExportFileName,
    setIsImportDialogOpen,
    loadLocalOutlines,
    loadRulesFromLocalFile: handleLoadRulesFromLocalFile,
    loadRulesFromNovel: handleLoadRulesFromNovel,
    handleFileUpload,
    handleUploadClick,
    deleteLocalFile,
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
    importRules
  };
};
