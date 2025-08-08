import React from 'react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Minimize2, Maximize2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOutlineOperations } from '@/hooks/useOutlineOperations';
import { toast } from 'sonner';
import OutlineRuleTable from '@/components/outline/OutlineRuleTable';
import OutlineCloudSyncDropdown from '@/components/outline/OutlineCloudSyncDropdown';
import OutlineSidebar from '@/components/outline/OutlineSidebar';
import ErrorBoundary from '@/components/ErrorBoundary';
import OverwriteConfirmDialog from '@/components/cloud/OverwriteConfirmDialog';
import EnhancedGenerationDialog from '@/components/outline/EnhancedGenerationDialog';
import { uid } from '@/utils/uid';
import { OutlineFileService } from '@/services/OutlineFileService';
import { useIsMobile } from '@/hooks/use-mobile';
import OutlineSidebarSheetButton from '@/components/outline/OutlineSidebarSheetButton';
import OutlineImportDialog from '@/components/outline/OutlineImportDialog';
import OutlineContentViewer from '@/components/outline/OutlineContentViewer';
import ChapterOutlineSidebar from '@/components/outline/ChapterOutlineSidebar';
import ChapterOutlineViewerDialog from '@/components/outline/ChapterOutlineViewerDialog';
import { useChapterOutlineOperations } from '@/hooks/outline/useChapterOutlineOperations';
import ChapterOutlineDialog from '@/components/outline/ChapterOutlineDialog';
import { useChapterOutlineGeneration } from '@/hooks/outline/useChapterOutlineGeneration';
import OutlineFileSelectDialog from '@/components/outline/OutlineFileSelectDialog';
import { ChapterOutlineService } from '@/services/ChapterOutlineService';

// 新增导入按钮组件
const ImportButton = ({ onClick }: { onClick: () => void }) => (
  <Button size="sm" variant="outline" onClick={onClick} className="px-3 py-1">
    导入
  </Button>
);

// 新增生成大纲按钮组件
const GenerateOutlineButton = ({ onClick, disabled }: { onClick: () => void, disabled?: boolean }) => (
  <Button size="sm" variant="default" onClick={onClick} disabled={disabled} className="px-3 py-1">
    生成大纲
  </Button>
);

// 新增生成章纲按钮组件
const GenerateChapterButton = ({ onClick, disabled }: { onClick: () => void, disabled?: boolean }) => (
  <Button size="sm" variant="secondary" onClick={onClick} disabled={disabled} className="px-3 py-1">
    生成章纲
  </Button>
);

const OutlineLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [overwriteDialog, setOverwriteDialog] = useState<{
    isOpen: boolean;
    fileName: string;
    fileType: string;
    pendingAction: (() => void) | null;
  }>({
    isOpen: false,
    fileName: '',
    fileType: '',
    pendingAction: null
  });

  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [rulesCollapsed, setRulesCollapsed] = useState(false);
  const [chapterGenerateDialogOpen, setChapterGenerateDialogOpen] = useState(false);
  const [chapterViewerOpen, setChapterViewerOpen] = useState(false);
  // 章纲相关状态
  const chapterOutlineOps = useChapterOutlineOperations();
  const chapterGeneration = useChapterOutlineGeneration();

  const {
    rules,
    fileName,
    loading,
    localOutlines,
    selectedFileId,
    selectedRules,
    isGenerating,
    isGenerateDialogOpen,
    generatedOutline,
    currentPage,
    totalPages,
    isImportDialogOpen,
    isCloudLoading,
    isSyncing,
    isLoggedIn,
    rulesFiles,
    getAllOutlines,
    setIsImportDialogOpen,
    loadLocalOutlines,
    loadCloudOutlines,
    loadRulesFromLocalFile,
    loadRulesFromNovel,
    deleteLocalFile,
    deleteCloudFile,
    renameLocalFile,
    openGenerateDialog,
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

  // 检查是否存在同名大纲文件 - 只检查本地文件
  const checkDuplicateOutline = (fileName: string): boolean => {
    // 只检查本地文件，不包括云端文件
    return localOutlines.some(outline => outline.name === fileName);
  };

  // 处理覆盖确认
  const handleOverwriteConfirm = () => {
    if (overwriteDialog.pendingAction) {
      overwriteDialog.pendingAction();
    }
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
  };

  // 处理覆盖取消
  const handleOverwriteCancel = () => {
    setOverwriteDialog({
      isOpen: false,
      fileName: '',
      fileType: '',
      pendingAction: null
    });
    toast.info('文件加载已取消');
  };

  // 处理云端文件加载
  useEffect(() => {
    const state = location.state as any;
    if (state?.cloudFile && state?.loadAction) {
      handleCloudFileLoad(state);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleCloudFileLoad = async (state: any) => {
    try {
      const { cloudFile, loadAction, rules: cloudRules, fileName: cloudFileName, outlineContent } = state;

      // 先处理章纲文件的加载
      if (loadAction === 'loadCloudChapterOutline') {
        if (cloudFile.type !== 'chapter_outline') {
          toast.error('该文件不是章纲文件，无法加载到章纲库');
          return;
        }
        const content = cloudFile.content || {};

        // 校验数据
        if (!Array.isArray(content.chapters)) {
          toast.error('云端文件数据格式不支持');
          return;
        }

        const fileName = cloudFile.name;
        // 检查是否已存在同名章纲文件
        const existingFiles = ChapterOutlineService.getSortedFiles();
        const existingFile = existingFiles.find(f => f.name === fileName);
        if (existingFile) {
          toast.error(`本地已存在名为 "${fileName}" 的章纲文件`);
          return;
        }

        // 创建并写入章纲内容
        const success = chapterOutlineOps.createFile(
          fileName,
          content.sourceOutlineId,
          content.sourceOutlineName
        );
        if (success) {
          const files = ChapterOutlineService.getSortedFiles();
          const newFile = files.find(f => f.name === fileName);
          if (newFile) {
            ChapterOutlineService.updateFile(newFile.id, {
              ...newFile,
              chapters: content.chapters,
              textContent: content.textContent || '',
              totalChapters: content.totalChapters || content.chapters.length,
              currentBatch: content.currentBatch || 0
            });
            // 刷新并选中
            chapterOutlineOps.loadFiles();
            chapterOutlineOps.selectFile(newFile.id);
            toast.success(`章纲文件 "${fileName}" 已成功从云端加载`);
          }
        } else {
          toast.error('创建章纲文件失败');
        }
        return; // 章纲加载完成，直接返回
      }

      // 以下为大纲文件加载逻辑
      const content = cloudFile.content;
      
      // 确保只处理大纲类型的文件
      if (cloudFile.type !== 'outline') {
        console.log('文件类型不是大纲，跳过加载:', cloudFile.type);
        toast.error('该文件不是大纲文件，无法加载到大纲库');
        return;
      }
      
      if (loadAction === 'loadCloudRules' && cloudRules) {
        const targetFileName = cloudFileName || cloudFile.name;
        
        // 检查是否存在同名文件
        if (checkDuplicateOutline(targetFileName)) {
          setOverwriteDialog({
            isOpen: true,
            fileName: targetFileName,
            fileType: 'rules',
            pendingAction: () => loadCloudRulesFile(cloudRules, targetFileName)
          });
          return;
        }
        
        await loadCloudRulesFile(cloudRules, targetFileName);
        
      } else if (loadAction === 'loadCloudOutline' && outlineContent) {
        const targetFileName = cloudFileName || cloudFile.name;
        
        // 检查是否存在同名文件
        if (checkDuplicateOutline(targetFileName)) {
          setOverwriteDialog({
            isOpen: true,
            fileName: targetFileName,
            fileType: 'outline',
            pendingAction: () => loadCloudOutlineFile(outlineContent, targetFileName)
          });
          return;
        }
        
        await loadCloudOutlineFile(outlineContent, targetFileName);
        
      } else {
        if (content.rules && Array.isArray(content.rules)) {
          const targetFileName = content.fileName || cloudFile.name;
          
          // 检查是否存在同名文件
          if (checkDuplicateOutline(targetFileName)) {
            setOverwriteDialog({
              isOpen: true,
              fileName: targetFileName,
              fileType: 'rules',
              pendingAction: () => loadCloudRulesFile(content.rules, targetFileName)
            });
            return;
          }
          
          await loadCloudRulesFile(content.rules, targetFileName);
          
        } else if (content.outline) {
          const targetFileName = content.fileName || cloudFile.name;
          
          // 检查是否存在同名文件
          if (checkDuplicateOutline(targetFileName)) {
            setOverwriteDialog({
              isOpen: true,
              fileName: targetFileName,
              fileType: 'outline',
              pendingAction: () => loadCloudOutlineFile(content.outline, targetFileName)
            });
            return;
          }
          
          await loadCloudOutlineFile(content.outline, targetFileName);
          
        } else if (content.outlines && typeof content.outlines === 'object') {
          // 检查批量导入的重名文件
          const duplicateFiles: string[] = [];
          const filesToLoad: Array<{ fileName: string, data: any, type: 'rules' | 'outline' }> = [];
          
          for (const [outlineId, outlineData] of Object.entries(content.outlines)) {
            try {
              const data = outlineData as any;
              if (data.rules && Array.isArray(data.rules) && data.rules.length > 0) {
                const fileName = data.fileName || `规则-${outlineId.substring(0, 8)}`;
                if (checkDuplicateOutline(fileName)) {
                  duplicateFiles.push(fileName);
                }
                filesToLoad.push({ fileName, data: data.rules, type: 'rules' });
              } else if (data.generatedOutline) {
                const fileName = data.fileName || `生成大纲-${outlineId.substring(0, 8)}`;
                if (checkDuplicateOutline(fileName)) {
                  duplicateFiles.push(fileName);
                }
                filesToLoad.push({ fileName, data: data.generatedOutline, type: 'outline' });
              }
            } catch (error) {
              console.error('处理单个大纲失败:', error);
            }
          }
          
          if (duplicateFiles.length > 0) {
            setOverwriteDialog({
              isOpen: true,
              fileName: `${duplicateFiles.length}个文件 (${duplicateFiles.join(', ')})`,
              fileType: 'outline',
              pendingAction: () => loadMultipleOutlineFiles(filesToLoad)
            });
            return;
          }
          
          await loadMultipleOutlineFiles(filesToLoad);
          
        } else if (content.summary && content.selectedCount) {
          toast.warning('该文件没有包含有效的大纲内容');
        } else {
          toast.error('云端文件格式不正确或不支持');
        }
      }
    } catch (error) {
      toast.error('加载云端文件失败');
    }
  };

  // 加载云端规则文件 - 确保保存为本地文件，优化去重
  const loadCloudRulesFile = async (rules: any[], fileName: string) => {
    console.log('加载云端规则文件到本地:', fileName);
    
    // 删除同名的本地文件（如果存在）
    const existingFile = localOutlines.find(file => file.name === fileName);
    if (existingFile) {
      console.log('删除同名本地文件:', existingFile.id);
      OutlineFileService.deleteFile(existingFile.id);
    }
    
    const savedFile = OutlineFileService.saveFile(fileName, rules);
    if (savedFile) {
      console.log('云端规则文件保存成功:', savedFile.id, savedFile.name);
      
      // 使用 setTimeout 确保删除操作完成后再重新加载
      setTimeout(() => {
        loadLocalOutlines();
        const success = loadRulesFromLocalFile(savedFile.id);
        if (success) {
          toast.success(`云端规则文件 "${fileName}" 已成功加载到本地`);
        }
      }, 100);
    }
  };

  // 加载云端大纲文件 - 确保保存为本地文件，优化去重
  const loadCloudOutlineFile = async (outlineContent: string, fileName: string) => {
    console.log('加载云端大纲文件到本地:', fileName);
    
    // 删除同名的本地文件（如果存在）
    const existingFile = localOutlines.find(file => file.name === fileName);
    if (existingFile) {
      console.log('删除同名本地文件:', existingFile.id);
      OutlineFileService.deleteFile(existingFile.id);
    }
    
    const savedFile = OutlineFileService.saveGeneratedOutlineText(fileName, outlineContent);
    if (savedFile) {
      console.log('云端大纲文件保存成功:', savedFile.id, savedFile.name);
      
      // 使用 setTimeout 确保删除操作完成后再重新加载
      setTimeout(() => {
        loadLocalOutlines();
        toast.success(`云端大纲文件 "${fileName}" 已成功加载到本地`);
      }, 100);
    }
  };

  // 加载多个大纲文件 - 确保保存为本地文件
  const loadMultipleOutlineFiles = async (filesToLoad: Array<{ fileName: string, data: any, type: 'rules' | 'outline' }>) => {
    let successCount = 0;
    
    for (const fileToLoad of filesToLoad) {
      try {
        // 删除同名的本地文件（如果存在）
        const existingFile = localOutlines.find(file => file.name === fileToLoad.fileName);
        if (existingFile) {
          OutlineFileService.deleteFile(existingFile.id);
        }
        
        if (fileToLoad.type === 'rules') {
          const savedFile = OutlineFileService.saveFile(fileToLoad.fileName, fileToLoad.data);
          if (savedFile) successCount++;
        } else if (fileToLoad.type === 'outline') {
          const savedFile = OutlineFileService.saveGeneratedOutlineText(fileToLoad.fileName, fileToLoad.data);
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
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleLogin = () => {
    navigate('/login');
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
      toast.error('添加规则失败');
    }
  };

  const handleImportClick = () => {
    setIsImportDialogOpen(true);
  };

  // 生成大纲的处理函数
  const handleGenerateOutline = async (prompt: string) => {
    await generateOutline(prompt);
  };

  // 保存大纲的处理函数 - 优化防重复
  const handleSaveOutline = async (title: string, content: string) => {
    console.log('保存大纲:', title);
    const success = await saveGeneratedOutline(title, content);
    if (success) {
      // 不需要再次调用 loadLocalOutlines，因为 saveGeneratedOutline 已经更新了状态
      closeGenerateDialog();
      toast.success('大纲已保存');
    }
    return success;
  };

  // 处理文件选择查看
  const handleFileView = (file: any) => {
    console.log('处理文件查看:', file);
    setSelectedFile(file);
    setViewerOpen(true);
  };

  // 章纲生成完成后的回调
  const handleChapterGenerated = () => {
    chapterOutlineOps.loadFiles();
  };

  // 打开章纲生成对话框
  const handleOpenChapterGenerate = () => {
    setChapterGenerateDialogOpen(true);
  };

  // 处理章纲文件选择查看
  const handleChapterFileSelect = (fileId: string) => {
    chapterOutlineOps.selectFile(fileId);
    setChapterViewerOpen(true);
  };

  // 从选中的大纲文件生成章纲
  const handleGenerateFromOutline = (outlineFile: any) => {
    if (!outlineFile.isGeneratedOutline) {
      toast.error('只能从生成的大纲文件生成章纲');
      return;
    }
    
    const outlineContent = outlineFile.outlineContent || outlineFile.content || '';
    if (!outlineContent.trim()) {
      toast.error('大纲内容为空，无法生成章纲');
      return;
    }
    
    // 调用章纲生成功能
    chapterGeneration.openDialog(outlineContent, outlineFile.name);
    setChapterGenerateDialogOpen(false);
  };

  // 只返回本地文件，不包括云端文件
  const allOutlines = localOutlines;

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
              ) : null}
            </div>
          </div>

          {user && (
            <div className="mb-6">
              <OutlineCloudSyncDropdown 
                outlineFiles={allOutlines}
                rules={rules}
                onUploadSuccess={() => {
                  loadFromCloud();
                }}
              />
            </div>
          )}

          {!rulesCollapsed ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* 左侧大纲库 */}
              <div className={`${leftSidebarCollapsed ? 'lg:col-span-1' : 'lg:col-span-3'} hidden md:flex flex-col transition-all duration-300`}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-lg font-semibold ${leftSidebarCollapsed ? 'hidden' : 'block'}`}>大纲文件库</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
                    className="p-2"
                  >
                    {leftSidebarCollapsed ? '→' : '←'}
                  </Button>
                </div>
                {!leftSidebarCollapsed && (
                  <OutlineSidebar
                    files={allOutlines}
                    selectedFileId={selectedFileId}
                    onFileSelect={loadRulesFromLocalFile}
                    onFileView={handleFileView}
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

              {/* 中间主内容区 */}
              <div className={`${leftSidebarCollapsed && rightSidebarCollapsed ? 'lg:col-span-10' : 
                leftSidebarCollapsed || rightSidebarCollapsed ? 'lg:col-span-7' : 'lg:col-span-6'} transition-all duration-300`}>
                {/* 顶部操作按钮 */}
                <div className="flex gap-2 mb-3 items-center">
                  <ImportButton onClick={handleImportClick} />
                  <Button size="sm" variant="outline" onClick={handleAddRule} className="px-3 py-1">
                    添加规则
                  </Button>
                  <GenerateOutlineButton onClick={openGenerateDialog} disabled={rules.length === 0} />
                  <GenerateChapterButton onClick={handleOpenChapterGenerate} disabled={allOutlines.length === 0} />
                  <div className="ml-auto">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="px-2 py-1"
                      aria-label={rulesCollapsed ? '还原规则库' : '最小化规则库'}
                      onClick={() => setRulesCollapsed(!rulesCollapsed)}
                    >
                      {rulesCollapsed ? (
                        <Maximize2 className="h-4 w-4" />
                      ) : (
                        <Minimize2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                {rulesCollapsed ? (
                  <div className="mt-2 rounded border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                    已最小化规则库，点击上方按钮还原查看
                  </div>
                ) : (
                  <OutlineRuleTable
                    rules={rules}
                    fileName={fileName}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    loading={loading}
                    onRuleAdd={handleAddRule}
                    onPageChange={handlePageChange}
                    onImport={handleImportClick}
                    onExport={() => {}} // 空函数，保持接口兼容性
                    onGenerate={openGenerateDialog}
                  />
                )}
              </div>

              {/* 右侧章纲库 */}
              <div className={`${rightSidebarCollapsed ? 'lg:col-span-1' : 'lg:col-span-3'} hidden md:flex flex-col transition-all duration-300`}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-lg font-semibold ${rightSidebarCollapsed ? 'hidden' : 'block'}`}>章纲文件库</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
                    className="p-2"
                  >
                    {rightSidebarCollapsed ? '←' : '→'}
                  </Button>
                </div>
                {!rightSidebarCollapsed && (
                <ChapterOutlineSidebar
                  files={chapterOutlineOps.files}
                  selectedFileId={chapterOutlineOps.selectedFileId}
                  onFileSelect={handleChapterFileSelect}
                  onDelete={chapterOutlineOps.deleteFile}
                  onRename={chapterOutlineOps.renameFile}
                  onExport={chapterOutlineOps.exportChapterOutline}
                  onCreate={(name) => chapterOutlineOps.createFile(name)}
                />
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="mt-2 rounded border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                已最小化规则库，点击上方按钮还原查看
              </div>
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 hidden md:flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">大纲文件库</h2>
                  </div>
                  <OutlineSidebar
                    files={allOutlines}
                    selectedFileId={selectedFileId}
                    onFileSelect={loadRulesFromLocalFile}
                    onFileView={handleFileView}
                    onDeleteLocal={deleteLocalFile}
                    onDeleteCloud={deleteCloudFile}
                    onRename={renameLocalFile}
                    onUpdate={() => {
                      loadLocalOutlines();
                      loadFromCloud();
                    }}
                  />
                </div>
                <div className="lg:col-span-6 hidden md:flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold">章纲文件库</h2>
                  </div>
                  <ChapterOutlineSidebar
                    files={chapterOutlineOps.files}
                    selectedFileId={chapterOutlineOps.selectedFileId}
                    onFileSelect={handleChapterFileSelect}
                    onDelete={chapterOutlineOps.deleteFile}
                    onRename={chapterOutlineOps.renameFile}
                    onExport={chapterOutlineOps.exportChapterOutline}
                    onCreate={(name) => chapterOutlineOps.createFile(name)}
                  />
                </div>
              </div>
            </>
          )}
          {/* 移动端悬浮按钮 */}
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

        {/* 只保留导入对话框 */}
        <OutlineImportDialog
          open={isImportDialogOpen}
          onOpenChange={setIsImportDialogOpen}
          onImport={importRules}
        />

        {/* 大纲内容查看器 */}
        <OutlineContentViewer
          file={selectedFile}
          open={viewerOpen}
          onOpenChange={setViewerOpen}
          onUpdate={() => {
            loadLocalOutlines();
            loadFromCloud();
          }}
          onChapterGenerated={handleChapterGenerated}
        />

        {/* 章纲文件查看器 */}
        <ChapterOutlineViewerDialog
          file={chapterOutlineOps.getSelectedFile()}
          open={chapterViewerOpen}
          onOpenChange={setChapterViewerOpen}
          onUpdateTextContent={chapterOutlineOps.updateTextContent}
          onRename={chapterOutlineOps.renameFile}
          onExport={chapterOutlineOps.exportChapterOutline}
        />

        {/* 章纲生成对话框 */}
        <ChapterOutlineDialog
          isOpen={chapterGeneration.isDialogOpen}
          isGenerating={chapterGeneration.isGenerating}
          currentFile={chapterGeneration.currentFile}
          generatedChapters={chapterGeneration.generatedChapters}
          onGenerate={chapterGeneration.generateChapters}
          onContinueGeneration={chapterGeneration.continueGeneration}
          onClose={chapterGeneration.closeDialog}
          onSave={chapterGeneration.saveChapterFile}
          sourceOutline={(chapterGeneration.currentFile as any)?.sourceOutline || ''}
        />

        {/* 大纲文件选择对话框 */}
        <OutlineFileSelectDialog
          open={chapterGenerateDialogOpen}
          onOpenChange={setChapterGenerateDialogOpen}
          files={allOutlines}
          onSelectFile={handleGenerateFromOutline}
        />

        <OverwriteConfirmDialog
          isOpen={overwriteDialog.isOpen}
          fileName={overwriteDialog.fileName}
          fileType={overwriteDialog.fileType}
          onConfirm={handleOverwriteConfirm}
          onCancel={handleOverwriteCancel}
        />
      </div>
    </ErrorBoundary>
  );
};

export default OutlineLibrary;
